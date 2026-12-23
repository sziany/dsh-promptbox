import { randomUUID } from 'node:crypto'
import { promises as fs } from 'node:fs'
import path from 'node:path'

export const MAX_PROMPTS = 2000
export const MAX_TITLE = 200
export const MAX_CONTENT = 200000
export const MAX_CATEGORY = 80
export const MAX_TAGS = 20
export const MAX_TAG = 40

export class InvalidLibraryError extends Error {
  constructor() {
    super('Invalid dsh-promptbox library')
    this.name = 'InvalidLibraryError'
    this.code = 'invalid-library'
  }
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function isTimestamp(value) {
  return Number.isInteger(value) && value >= 0
}

function emptyLibrary() {
  return { version: 1, prompts: [] }
}

function normalizeHostPrompt(raw) {
  if (!isRecord(raw)) return null
  if (typeof raw.id !== 'string') return null
  const id = raw.id.trim()
  if (!id || id.length > 200) return null
  if (typeof raw.title !== 'string' || typeof raw.content !== 'string') return null
  const title = raw.title.trim()
  if (!title || title.length > MAX_TITLE || !raw.content.trim() || raw.content.length > MAX_CONTENT) return null
  if (raw.category !== null && typeof raw.category !== 'string') return null
  const category = raw.category === null ? null : raw.category.trim() || null
  if (category !== null && category.length > MAX_CATEGORY) return null
  if (!Array.isArray(raw.tags) || raw.tags.length > MAX_TAGS) return null
  const tags = []
  const seenTags = new Set()
  for (const rawTag of raw.tags) {
    if (typeof rawTag !== 'string') return null
    const tag = rawTag.trim()
    if (!tag || tag.length > MAX_TAG) return null
    const key = tag.toLocaleLowerCase()
    if (seenTags.has(key)) continue
    seenTags.add(key)
    tags.push(tag)
  }
  if (typeof raw.favorite !== 'boolean') return null
  if (!isTimestamp(raw.createdAt) || !isTimestamp(raw.updatedAt)) return null
  if (raw.lastUsedAt !== null && !(Number.isInteger(raw.lastUsedAt) && raw.lastUsedAt > 0)) return null
  if (!Number.isInteger(raw.useCount) || raw.useCount < 0 || raw.useCount > 1000000000) return null
  return {
    id,
    title,
    content: raw.content,
    category,
    tags,
    favorite: raw.favorite,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    lastUsedAt: raw.lastUsedAt,
    useCount: raw.useCount,
  }
}

/**
 * Validate and copy one complete library without trusting extra fields in the
 * request or on disk. The client keeps the same shape; this boundary is what
 * makes a partial or hand-edited request safe to persist.
 */
export function normalizeHostLibrary(raw) {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.prompts)) return null
  if (raw.prompts.length > MAX_PROMPTS) return null
  const ids = new Set()
  const prompts = []
  for (const rawPrompt of raw.prompts) {
    const prompt = normalizeHostPrompt(rawPrompt)
    if (!prompt || ids.has(prompt.id)) return null
    ids.add(prompt.id)
    prompts.push(prompt)
  }
  return { version: 1, prompts }
}

function cloneLibrary(library) {
  return JSON.parse(JSON.stringify(library))
}

/**
 * DSH Desktop starts the GUI on an ephemeral loopback port, so browser storage
 * is not durable across launches. This store owns a single JSON file in DSH's
 * persistent storage directory instead.
 */
export function createFileLibraryStore(filePath) {
  let state = emptyLibrary()
  let warning = false
  let loaded = false
  let tail = Promise.resolve()

  function enqueue(task) {
    const run = tail.then(task, task)
    tail = run.then(() => undefined, () => undefined)
    return run
  }

  async function backupUnreadableFile() {
    const backup = `${filePath}.corrupt-${Date.now()}-${randomUUID().slice(0, 8)}.json`
    try {
      await fs.rename(filePath, backup)
      return backup
    } catch (error) {
      if (error && error.code === 'ENOENT') return null
      throw error
    }
  }

  async function ensureLoaded() {
    if (loaded) return
    let text
    try {
      text = await fs.readFile(filePath, 'utf8')
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        state = emptyLibrary()
        // A corrupt file from an earlier launch was moved aside. Until the
        // user saves a replacement library, keep warning on later launches too.
        try {
          const entries = await fs.readdir(path.dirname(filePath))
          warning = entries.some(name => name.startsWith(`${path.basename(filePath)}.corrupt-`))
        } catch {
          warning = false
        }
        loaded = true
        return
      }
      throw error
    }
    let parsed = null
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = null
    }
    const normalized = normalizeHostLibrary(parsed)
    if (normalized !== null) {
      state = normalized
      warning = false
      loaded = true
      return
    }
    // Preserve unreadable data for manual recovery, then let the user import a
    // backup into a fresh library instead of making the plugin unusable.
    await backupUnreadableFile()
    state = emptyLibrary()
    warning = true
    loaded = true
  }

  async function readLibrary() {
    return enqueue(async () => {
      await ensureLoaded()
      return { library: cloneLibrary(state), warning }
    })
  }

  async function writeLibrary(rawLibrary, options = {}) {
    const normalized = normalizeHostLibrary(rawLibrary)
    if (normalized === null) throw new InvalidLibraryError()
    return enqueue(async () => {
      await ensureLoaded()
      if (options.ifEmpty === true && state.prompts.length > 0) {
        return { written: false, library: cloneLibrary(state), warning }
      }
      const directory = path.dirname(filePath)
      await fs.mkdir(directory, { recursive: true, mode: 0o700 })
      const temporary = path.join(directory, `.library.json.${process.pid}.${randomUUID()}.tmp`)
      let handle
      try {
        handle = await fs.open(temporary, 'w', 0o600)
        await handle.writeFile(JSON.stringify(normalized), 'utf8')
        await handle.sync()
        await handle.close()
        handle = undefined
        await fs.rename(temporary, filePath)
        // The rename is the commit point. Syncing the directory is a best-effort
        // durability improvement for the POSIX filesystems supported here.
        try {
          const directoryHandle = await fs.open(directory, 'r')
          try {
            await directoryHandle.sync()
          } finally {
            await directoryHandle.close()
          }
        } catch {
          // Some filesystems refuse directory fsync; the atomic rename still stands.
        }
      } catch (error) {
        if (handle !== undefined) await handle.close().catch(() => {})
        await fs.rm(temporary, { force: true }).catch(() => {})
        throw error
      }
      state = normalized
      warning = false
      loaded = true
      return { written: true, library: cloneLibrary(normalized), warning: false }
    })
  }

  return {
    filePath,
    readLibrary,
    writeLibrary,
  }
}
