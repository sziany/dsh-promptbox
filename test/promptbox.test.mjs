import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { webcrypto } from 'node:crypto'

const root = new URL('../', import.meta.url)
const source = readFileSync(new URL('client.js', root), 'utf8')
const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'))

function loadPlugin() {
  let definition
  const window = {
    __ModuleLoader__: {
      load(value) {
        definition = value
      },
    },
  }
  if (!globalThis.crypto) globalThis.crypto = webcrypto
  new Function('window', source)(window)
  assert.ok(definition)
  assert.equal(definition.id, '@sziany/dsh-promptbox')
  const react = {
    createElement() {},
    useState() {},
    useEffect() {},
    useRef() {},
    useMemo() {},
    useSyncExternalStore() {},
  }
  const plugin = definition.factory((id) => {
    if (id === 'react') return react
    if (id === 'react-dom') return { createPortal() {} }
    throw new Error(`unexpected client dependency: ${id}`)
  })
  return plugin
}

const plugin = loadPlugin()
const {
  STRINGS,
  STORAGE_KEY,
  EXPORT_KIND,
  createStore,
  normalizeTags,
  normalizeLibrary,
  batchPromptsFromText,
  filterPrompts,
  categoriesOf,
} = plugin.__test

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function emptyLibrary() {
  return { version: 1, prompts: [] }
}

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
    removeItem(key) {
      values.delete(key)
    },
    read(key) {
      return values.has(key) ? values.get(key) : null
    },
  }
}

function createBackend(initial = emptyLibrary(), options = {}) {
  let library = clone(initial)
  let warning = options.warning === true
  let failGet = false
  let failPut = false
  const calls = []
  function response(payload) {
    return { ok: true, status: 200, json: async () => clone(payload) }
  }
  return {
    calls,
    async request(url, init = {}) {
      const method = init.method || 'GET'
      calls.push({ url, method, body: init.body })
      if (method === 'GET') {
        if (failGet) throw new Error('network unavailable')
        return response({ library, warning })
      }
      if (method === 'PUT') {
        if (failPut) return { ok: false, status: 500, json: async () => ({ error: 'storage' }) }
        const payload = JSON.parse(init.body)
        if (payload.ifEmpty === true && library.prompts.length > 0) {
          return { ok: false, status: 409, json: async () => ({ error: 'not-empty', library, warning }) }
        }
        library = clone(payload.library)
        warning = false
        return response({ library, warning })
      }
      throw new Error(`unexpected method ${method}`)
    },
    getLibrary() {
      return clone(library)
    },
    setFailGet(value) {
      failGet = value
    },
    setFailPut(value) {
      failPut = value
    },
  }
}

function makeClient(options = {}) {
  const backend = options.backend || createBackend(options.initial || emptyLibrary(), options)
  const legacy = options.legacyStorage || memoryStorage()
  const store = createStore({ request: backend.request, legacyStorage: legacy })
  return { store, backend, legacy }
}

async function loadClient(options = {}) {
  const client = makeClient(options)
  assert.deepEqual(await client.store.load(), { ok: true })
  return client
}

function exportedPrompt(title, content, extra = {}) {
  return {
    id: `seed-${title.toLowerCase().replace(/\s+/g, '-')}`,
    title,
    content,
    category: null,
    tags: [],
    favorite: false,
    createdAt: 1000,
    updatedAt: 1000,
    lastUsedAt: null,
    useCount: 0,
    ...extra,
  }
}

test('manifests, resources, and inject surfaces match the bundle contract', () => {
  assert.equal(manifest.name, '@sziany/dsh-promptbox')
  assert.equal(manifest.type, 'module')
  assert.equal(manifest.license, 'MIT')
  assert.equal(manifest.exports['.'], './index.js')
  assert.equal(manifest.exports['./client'], './client.js')
  assert.equal(manifest.exports['./icon'], './icon.svg')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.equal(manifest.dsh.client.immediately, true)
  assert.equal(manifest.engines.dsh, '^0.3.0-rc.4')
  assert.ok(manifest.files.includes('client.js'))
  assert.ok(manifest.files.includes('index.js'))
  assert.ok(manifest.files.includes('library-store.js'))
  assert.ok(manifest.files.includes('library-route.js'))
  assert.ok(manifest.files.includes('LICENSE'))
  assert.ok(manifest.files.includes('docs'))
  assert.ok(manifest.files.includes('locale/*.json'))
  const patch = readFileSync(new URL('cordis.patch.yml', root), 'utf8')
  assert.match(patch, /id: dsh-promptbox/)
  assert.match(patch, /name: '@sziany\/dsh-promptbox'/)
  for (const locale of ['en', 'zh']) {
    const meta = JSON.parse(readFileSync(new URL(`locale/${locale}.json`, root), 'utf8'))
    assert.equal(meta.meta.title, 'dsh-promptbox')
    assert.ok(meta.meta.description.length > 40)
  }
  const icon = readFileSync(new URL('icon.svg', root), 'utf8')
  assert.match(icon, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
  assert.doesNotMatch(icon, /<script|<text|<style|\son[a-z]+=/i)
  const license = readFileSync(new URL('LICENSE', root), 'utf8')
  assert.match(license, /^MIT License\n/)
  assert.match(license, /Copyright \(c\) 2026 sziany/)
  for (const name of ['overview', 'picker']) {
    const illustration = readFileSync(new URL(`docs/${name}.svg`, root), 'utf8')
    assert.match(illustration, /<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/)
    assert.doesNotMatch(illustration, /<script|\son[a-z]+=/i)
  }
})

test('the UI never sends a message and only talks to its own owner-only library route', () => {
  assert.doesNotMatch(source, /\bactions\.submit\s*\(/)
  assert.doesNotMatch(source, /\binputActions\.submit\s*\(/)
  assert.match(source, /actions\.insertText\s*\(/)
  assert.match(source, /actions\.setDraft\s*\(/)
  assert.match(source, /const LIBRARY_API = '\/__dsh_promptbox\/api\/library'/)
  assert.doesNotMatch(source, /XMLHttpRequest/)
  const host = readFileSync(new URL('index.js', root), 'utf8')
  assert.match(host, /auth: 'required'/)
  const route = readFileSync(new URL('library-route.js', root), 'utf8')
  assert.match(route, /peer\.principal\?\.kind !== 'owner'/)
})

test('locale dictionaries have matching keys, placeholders, and non-empty copy', () => {
  const en = STRINGS.en
  const zh = STRINGS.zh
  assert.deepEqual(Object.keys(en).sort(), Object.keys(zh).sort())
  for (const key of Object.keys(en)) {
    assert.ok(en[key].trim(), `empty English text: ${key}`)
    assert.ok(zh[key].trim(), `empty Chinese text: ${key}`)
    const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort()
    assert.deepEqual(placeholders(en[key]), placeholders(zh[key]), `placeholder mismatch: ${key}`)
  }
})

test('plugin exports are shaped as a DSH Client plugin', () => {
  assert.equal(typeof plugin.apply, 'function')
  assert.deepEqual(plugin.inject, ['slots', 'locale'])
})

test('apply registers the sidebar entry, main panel, and composer entry', () => {
  const registrations = []
  const effects = []
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => ({ ok: false, status: 500, json: async () => ({}) })
  try {
    const ctx = {
      locale: {
        bind: () => key => key,
        register: () => () => {},
        subscribe: () => () => {},
        getSnapshot: () => ({}),
      },
      effect(callback, label) {
        effects.push(label)
      },
      get() {
        return undefined
      },
      slots: {
        inject(key, callback) {
          callback()
          return () => {}
        },
        register(options, component) {
          registrations.push({ options, component })
          return () => {}
        },
      },
    }
    plugin.apply(ctx)
    assert.equal(registrations.length, 3)
    const sidebar = registrations.find(item => item.options.name === 'sidebar.panellist')
    const main = registrations.find(item => item.options.name === 'main')
    const composer = registrations.find(item => item.options.name === 'conversation.input.left')
    assert.ok(sidebar)
    assert.ok(main)
    assert.ok(composer)
    assert.equal(sidebar.options.id, 'dsh-promptbox')
    assert.equal(sidebar.options.label(), 'sidebarLabel')
    assert.equal(main.options.key, 'dsh-promptbox')
    assert.equal(composer.options.id, 'dsh-promptbox')
    assert.equal(composer.options.label(), 'composerTrigger')
    assert.equal(typeof sidebar.component, 'function')
    assert.equal(typeof main.component, 'function')
    assert.equal(typeof composer.component, 'function')
    assert.ok(effects.some(label => /styles/.test(label)))
    assert.ok(effects.some(label => /shortcut/.test(label)))
    assert.ok(effects.some(label => /dictionaries/.test(label)))
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('tag normalization accepts English and Chinese commas and removes duplicates', () => {
  assert.deepEqual(normalizeTags('写作，周报, 写作, Research, research'), ['写作', '周报', 'Research'])
  assert.deepEqual(normalizeTags([]), [])
  assert.deepEqual(normalizeTags(42), [])
  assert.equal(normalizeTags(Array.from({ length: 40 }, (_, index) => `t${index}`)).length, 20)
})

test('store loads from the Host, persists edits, favorites, recents, and deletes', async () => {
  const { store, backend } = await loadClient()
  assert.equal(store.getSnapshot().status, 'ready')
  assert.equal(backend.calls[0].url, '/__dsh_promptbox/api/library')

  const saved = await store.savePrompt({
    title: '  Weekly report  ',
    content: ' Draft the report\nwith highlights. ',
    category: ' Work ',
    tags: 'weekly, planning, weekly',
    favorite: true,
  })
  assert.deepEqual(saved, { ok: true })
  let prompts = store.getSnapshot().prompts
  assert.equal(prompts.length, 1)
  const first = prompts[0]
  assert.equal(first.title, 'Weekly report')
  assert.equal(first.content, ' Draft the report\nwith highlights. ')
  assert.equal(first.category, 'Work')
  assert.deepEqual(first.tags, ['weekly', 'planning'])
  assert.equal(first.favorite, true)
  assert.equal(first.useCount, 0)
  assert.ok(first.id)
  assert.equal(backend.getLibrary().prompts[0].id, first.id)

  // A fresh browser client over the same Host backend sees the saved prompt.
  const reloaded = makeClient({ backend })
  assert.deepEqual(await reloaded.store.load(), { ok: true })
  assert.equal(reloaded.store.getSnapshot().prompts[0].title, 'Weekly report')

  const edited = await store.savePrompt({
    id: first.id,
    expectedUpdatedAt: first.updatedAt,
    title: 'New title',
    content: 'New content',
    category: '',
    tags: 'one, two',
    favorite: false,
  })
  assert.deepEqual(edited, { ok: true })
  prompts = store.getSnapshot().prompts
  assert.equal(prompts.length, 1)
  assert.equal(prompts[0].id, first.id)
  assert.equal(prompts[0].createdAt, first.createdAt)
  assert.ok(prompts[0].updatedAt > first.updatedAt)
  assert.equal(prompts[0].title, 'New title')
  assert.equal(prompts[0].category, null)
  assert.deepEqual(prompts[0].tags, ['one', 'two'])
  assert.equal(prompts[0].favorite, false)

  assert.deepEqual(await store.toggleFavorite(first.id), { ok: true })
  assert.equal(store.getSnapshot().prompts[0].favorite, true)

  const before = Date.now()
  assert.deepEqual(await store.markUsed(first.id), { ok: true })
  assert.ok(store.getSnapshot().prompts[0].lastUsedAt >= before)
  assert.equal(store.getSnapshot().prompts[0].useCount, 1)
  assert.deepEqual(await store.markUsed(first.id), { ok: true })
  assert.equal(store.getSnapshot().prompts[0].useCount, 2)

  assert.deepEqual(await store.deletePrompt(first.id), { ok: true })
  assert.equal(store.getSnapshot().prompts.length, 0)
  assert.deepEqual(await store.deletePrompt(first.id), { ok: false, error: 'not-found' })
})

test('loading failure is retryable and a failed save leaves local state untouched', async () => {
  const { store, backend } = makeClient()
  backend.setFailGet(true)
  assert.deepEqual(await store.load(), { ok: false, error: 'storage' })
  assert.equal(store.getSnapshot().status, 'error')
  assert.equal(store.getSnapshot().prompts.length, 0)
  backend.setFailGet(false)
  assert.deepEqual(await store.load(), { ok: true })
  assert.equal(store.getSnapshot().status, 'ready')

  assert.deepEqual(await store.savePrompt({ title: '', content: 'body' }), { ok: false, error: 'title' })
  assert.deepEqual(await store.savePrompt({ title: 'title', content: '   ' }), { ok: false, error: 'content' })
  assert.deepEqual(await store.savePrompt({ title: 'Kept', content: 'body' }), { ok: true })
  const before = store.getSnapshot()
  backend.setFailPut(true)
  assert.deepEqual(await store.savePrompt({ title: 'Lost', content: 'body' }), { ok: false, error: 'storage' })
  assert.equal(store.getSnapshot(), before)
  backend.setFailPut(false)
  assert.deepEqual(await store.savePrompt({ title: 'Second', content: 'body' }), { ok: true })
  assert.equal(store.getSnapshot().prompts.length, 2)
})

test('a stale edit is rejected instead of overwriting a newer favorite change', async () => {
  const { store } = await loadClient()
  await store.savePrompt({ title: 'One', content: 'first' })
  const original = store.getSnapshot().prompts[0]
  assert.deepEqual(await store.toggleFavorite(original.id), { ok: true })
  const newer = store.getSnapshot().prompts[0]
  assert.ok(newer.updatedAt > original.updatedAt)
  assert.equal(newer.favorite, true)
  const conflict = await store.savePrompt({
    id: original.id,
    expectedUpdatedAt: original.updatedAt,
    title: 'Stale title',
    content: 'stale content',
    favorite: false,
  })
  assert.deepEqual(conflict, { ok: false, error: 'conflict' })
  assert.equal(store.getSnapshot().prompts[0].title, 'One')
  assert.equal(store.getSnapshot().prompts[0].favorite, true)
  assert.deepEqual(await store.savePrompt({
    id: original.id,
    expectedUpdatedAt: newer.updatedAt,
    title: 'Fresh title',
    content: 'fresh content',
    favorite: true,
  }), { ok: true })
})

test('large content is rejected instead of truncated while smaller content succeeds', async () => {
  const { store } = await loadClient()
  const tooLarge = 'x'.repeat(200001)
  assert.deepEqual(await store.savePrompt({ title: 'Long', content: tooLarge }), { ok: false, error: 'content-too-long' })
  assert.equal(store.getSnapshot().prompts.length, 0)
  assert.equal(normalizeLibrary({ version: 1, prompts: [exportedPrompt('Long', tooLarge)] }, 1000).prompts.length, 0)
  assert.equal(normalizeLibrary({ version: 1, prompts: [exportedPrompt('OK', 'x'.repeat(200000))] }, 1000).prompts.length, 1)
})

test('legacy localStorage data migrates only into an empty durable library', async () => {
  const legacyLibrary = {
    version: 1,
    prompts: [exportedPrompt('Migrated', 'from local storage', { category: 'Old', tags: ['legacy'], favorite: true })],
  }
  const legacy = memoryStorage({ [STORAGE_KEY]: JSON.stringify(legacyLibrary) })
  const { store, backend } = await loadClient({ legacyStorage: legacy })
  assert.equal(store.getSnapshot().prompts.length, 1)
  assert.equal(store.getSnapshot().prompts[0].title, 'Migrated')
  assert.equal(store.getSnapshot().prompts[0].favorite, true)
  assert.equal(backend.getLibrary().prompts.length, 1)
  assert.equal(legacy.read(STORAGE_KEY), null)

  const existing = createBackend({ version: 1, prompts: [exportedPrompt('Durable', 'host copy')] })
  const legacyTwo = memoryStorage({ [STORAGE_KEY]: JSON.stringify(legacyLibrary) })
  const loaded = await loadClient({ backend: existing, legacyStorage: legacyTwo })
  assert.equal(loaded.store.getSnapshot().prompts[0].title, 'Durable')
  assert.ok(legacyTwo.read(STORAGE_KEY))
})

test('a failed legacy migration stays retryable and keeps the old data until success', async () => {
  const legacyLibrary = {
    version: 1,
    prompts: [exportedPrompt('Migrated later', 'retry me')],
  }
  const legacy = memoryStorage({ [STORAGE_KEY]: JSON.stringify(legacyLibrary) })
  const { store, backend } = makeClient({ legacyStorage: legacy })
  backend.setFailPut(true)
  assert.deepEqual(await store.load(), { ok: false, error: 'storage' })
  assert.equal(store.getSnapshot().status, 'error')
  assert.ok(legacy.read(STORAGE_KEY))
  assert.equal(backend.getLibrary().prompts.length, 0)

  backend.setFailPut(false)
  assert.deepEqual(await store.load(), { ok: true })
  assert.equal(store.getSnapshot().status, 'ready')
  assert.equal(store.getSnapshot().prompts[0].title, 'Migrated later')
  assert.equal(legacy.read(STORAGE_KEY), null)
})

test('legacy migration cannot overwrite prompts written by another window in between', async () => {
  const legacyLibrary = {
    version: 1,
    prompts: [exportedPrompt('Old local copy', 'from legacy storage')],
  }
  const legacy = memoryStorage({ [STORAGE_KEY]: JSON.stringify(legacyLibrary) })
  const backend = createBackend()
  const originalRequest = backend.request
  let raced = false
  backend.request = async (url, init = {}) => {
    const response = await originalRequest(url, init)
    if (!raced && (init.method || 'GET') === 'GET' && response.ok) {
      raced = true
      await originalRequest(url, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ library: { version: 1, prompts: [exportedPrompt('Other window', 'newer data')] } }),
      })
    }
    return response
  }
  const { store } = makeClient({ backend, legacyStorage: legacy })
  assert.deepEqual(await store.load(), { ok: true })
  assert.equal(store.getSnapshot().prompts[0].title, 'Other window')
  assert.equal(backend.getLibrary().prompts[0].title, 'Other window')
  assert.ok(legacy.read(STORAGE_KEY), 'unmigrated legacy data is kept for manual recovery')
})

test('loading skips malformed records and repairs duplicate or missing IDs', () => {
  const stored = {
    version: 1,
    prompts: [
      { id: 'same', title: 'First', content: 'one' },
      { id: 'same', title: 'Second', content: 'two' },
      { title: 'Third', content: 'three', favorite: true },
      { id: 'bad', title: '  ', content: 'missing title' },
      null,
    ],
  }
  const normalized = normalizeLibrary(stored, 1000)
  assert.equal(normalized.prompts.length, 3)
  assert.equal(new Set(normalized.prompts.map(prompt => prompt.id)).size, 3)
  assert.notEqual(normalized.prompts[0].id, normalized.prompts[1].id)
  assert.equal(normalized.prompts[2].favorite, true)
  assert.equal(normalizeLibrary(null, 1000), null)
  assert.equal(normalizeLibrary({ prompts: 'nope' }, 1000), null)
})

test('export and import round-trip while merge skips duplicates and keeps IDs safe', async () => {
  const source = await loadClient()
  await source.store.savePrompt({ title: 'Alpha', content: 'first', category: 'C', tags: 'a,b', favorite: true })
  await source.store.savePrompt({ title: 'Beta', content: 'second', tags: 'c' })
  const payload = source.store.exportLibrary()
  assert.equal(payload.kind, EXPORT_KIND)
  assert.equal(payload.version, 1)
  assert.equal(payload.prompts.length, 2)
  assert.ok(payload.exportedAt)
  const originalAlphaId = payload.prompts[0].id

  const target = await loadClient()
  await target.store.savePrompt({ title: 'Alpha', content: 'first', category: 'C', tags: 'b,a', favorite: false })

  const firstImport = await target.store.importLibrary(JSON.stringify(payload))
  assert.equal(firstImport.ok, true)
  assert.equal(firstImport.imported, 1)
  assert.equal(firstImport.skipped, 1)
  assert.equal(target.store.getSnapshot().prompts.length, 2)
  const importedBeta = target.store.getSnapshot().prompts.find(prompt => prompt.title === 'Beta')
  assert.ok(importedBeta)

  const duplicateImport = await target.store.importLibrary(JSON.stringify(payload))
  assert.equal(duplicateImport.ok, true)
  assert.equal(duplicateImport.imported, 0)
  assert.equal(duplicateImport.skipped, 2)
  assert.equal(target.store.getSnapshot().prompts.length, 2)

  const withConflict = JSON.parse(JSON.stringify(payload))
  withConflict.prompts.push({ id: originalAlphaId, title: 'Alpha 2', content: 'different' })
  withConflict.prompts.push({ title: '', content: 'invalid' })
  const conflictImport = await target.store.importLibrary(JSON.stringify(withConflict))
  assert.equal(conflictImport.ok, true)
  assert.equal(conflictImport.imported, 1)
  assert.equal(conflictImport.skipped, 3)
  const alpha = target.store.getSnapshot().prompts.find(prompt => prompt.title === 'Alpha')
  const alpha2 = target.store.getSnapshot().prompts.find(prompt => prompt.title === 'Alpha 2')
  assert.equal(alpha.content, 'first')
  assert.notEqual(alpha2.id, alpha.id)
  assert.equal(new Set(target.store.getSnapshot().prompts.map(prompt => prompt.id)).size, 3)

  assert.deepEqual(await target.store.importLibrary('{no'), { ok: false, error: 'invalid' })
  assert.deepEqual(await target.store.importLibrary('[]'), { ok: false, error: 'invalid' })
  assert.deepEqual(await target.store.importLibrary('{"prompts":[]}'), { ok: false, error: 'invalid' })
  assert.deepEqual(await target.store.importLibrary(JSON.stringify({ kind: EXPORT_KIND, version: 2, prompts: [] })), { ok: false, error: 'invalid' })
})

test('filtering searches all prompt fields and respects favorites, recents, and categories', () => {
  const now = Date.now()
  const items = [
    { id: 'a', title: 'Alpha', content: 'weekly plan', category: 'Work', tags: ['writing'], favorite: false, createdAt: now, updatedAt: now - 1, lastUsedAt: null, useCount: 0 },
    { id: 'b', title: 'Beta', content: '写周报', category: 'Work', tags: ['weekly'], favorite: true, createdAt: now, updatedAt: now - 5, lastUsedAt: now - 10, useCount: 2 },
    { id: 'c', title: 'Gamma', content: 'code review', category: 'Code', tags: ['review'], favorite: false, createdAt: now, updatedAt: now - 2, lastUsedAt: now - 2, useCount: 1 },
  ]
  assert.deepEqual(filterPrompts(items, { filter: 'all' }).map(item => item.id), ['b', 'c', 'a'])
  assert.deepEqual(filterPrompts(items, { filter: 'favorites' }).map(item => item.id), ['b'])
  assert.deepEqual(filterPrompts(items, { filter: 'recent' }).map(item => item.id), ['c', 'b'])
  assert.deepEqual(filterPrompts(items, { query: '周报' }).map(item => item.id), ['b'])
  assert.deepEqual(filterPrompts(items, { query: 'work 周报' }).map(item => item.id), ['b'])
  assert.deepEqual(filterPrompts(items, { query: 'work weekly' }).map(item => item.id), ['b', 'a'])
  assert.deepEqual(filterPrompts(items, { query: 'review' }).map(item => item.id), ['c'])
  assert.deepEqual(filterPrompts(items, { category: 'Work' }).map(item => item.id), ['b', 'a'])
  assert.deepEqual(filterPrompts(items, { query: 'missing' }), [])
  assert.deepEqual(categoriesOf(items), ['Code', 'Work'])
  assert.deepEqual(filterPrompts(items, { tag: 'weekly' }).map(item => item.id), ['b'])
  assert.deepEqual(filterPrompts(items, { category: 'Work', tag: 'writing' }).map(item => item.id), ['a'])
  assert.deepEqual(filterPrompts(items, { category: 'Code', tag: 'weekly' }), [])
})

test('pick-a-prompt ordering stays predictable and search ranks title matches first', () => {
  const now = 1000
  const base = { category: null, tags: [], favorite: false, createdAt: now, updatedAt: now, lastUsedAt: null, useCount: 0 }
  const tied = [
    { ...base, id: 'z', title: 'Zed', content: 'same' },
    { ...base, id: 'a', title: 'Alpha', content: 'same' },
    { ...base, id: 'm', title: 'Middle', content: 'same' },
  ]
  assert.deepEqual(filterPrompts(tied, {}).map(item => item.id), ['z', 'a', 'm'])

  const ranked = [
    { ...base, id: 'content', title: 'Misc', content: 'review this carefully' },
    { ...base, id: 'tag', title: 'Misc two', content: 'none', tags: ['review'] },
    { ...base, id: 'title', title: 'Review checklist', content: 'none' },
  ]
  assert.deepEqual(filterPrompts(ranked, { query: 'review' }).map(item => item.id), ['title', 'tag', 'content'])
})

test('a pasted numbered list becomes one prompt per item with editable derived titles', () => {
  const sample = [
    '1. 从第一性原理出发，找到最本质原因，修复一下。',
    '',
    '2. 先问一些不清晰的问题，对齐我的喜好，然后再出3版方案。',
    '',
    '3. 不要默认我提出的问题定义就是正确的。你先分析我真正想解决的底层需求，判断我有没有把症状误认为原因、把手段误认为目标。如果存在更值得解决的问题，直接指出来',
    '',
    '4. 不要只考虑这个改动产生的直接效果。继续推演它的二阶、三阶影响，尤其关注对其他模块、用户行为、系统复杂度和长期维护成本的潜在影响。',
    '',
    '5. 其他领域里有没有类似的方案，用跨领域的方式全面思考，找到最优解。',
    '',
    '6. 先假设你当前认为最合理的方案是错误的。站在最强反对者的角度，寻找能够推翻它的证据、反例和边界情况。然后重新评估方案，看看有没有更好的解法。',
    '',
    '7. 深入分析整个代码库的Git历史、关键PR和架构演变过程。找出哪些设计是有意为之，哪些是历史遗留，哪些是为了解决已经不存在的问题而引入的。识别可以安全移除的历史包袱。',
    '',
    '8. 假设明天有一个完全不了解项目、但是能力很强的工程师来接手。请评估他理解整个项目需要付出的认知成本，找出那些命名混乱、抽象过度、职责不清晰、需要大量上下文才能理解的代码，并提出简化方案。',
    '',
    '9. 全面分析最近XX天里的所有的PR，找出最慢的那几个，看看有没有导致卡顿、可以优化的地方。',
    '',
    '10. 全面复盘最近XX时间的 Bug、返工、回滚和重复修改。不要只统计发生了什么，要分析这些问题背后有没有共同的根因。把能够预防的共性问题沉淀成项目规则、自动化或者Skill，避免我们反复支付同样的成本。',
  ].join('\n')
  const items = batchPromptsFromText(sample, 'auto')
  assert.equal(items.length, 10)
  assert.equal(items[0].content, '从第一性原理出发，找到最本质原因，修复一下。')
  assert.equal(items[0].title, '从第一性原理出发，找到最本质原因，修复一下')
  assert.ok(items[2].content.startsWith('不要默认我提出的问题定义就是正确的。你先分析'))
  assert.equal(items[2].title, '不要默认我提出的问题定义就是正确的')
  assert.ok(items[9].content.startsWith('全面复盘最近XX时间的 Bug'))
  assert.ok(items[9].title.startsWith('全面复盘最近XX时间的 Bug'))
  assert.ok(items.every(item => item.title.length > 0 && item.content.length > 0))
})

test('batch splitting supports auto, numbered, blank-line, and per-line modes safely', () => {
  assert.deepEqual(
    batchPromptsFromText('First prompt\nline two\n\nSecond prompt', 'auto'),
    [
      { title: 'First prompt', content: 'First prompt\nline two' },
      { title: 'Second prompt', content: 'Second prompt' },
    ],
  )
  assert.deepEqual(
    batchPromptsFromText('1、Alpha\n2、Beta', 'auto').map(item => item.content),
    ['Alpha', 'Beta'],
  )
  assert.deepEqual(
    batchPromptsFromText('Intro\n1. Alpha\n2. Beta', 'numbered').map(item => item.content),
    ['Alpha', 'Beta'],
  )
  assert.equal(batchPromptsFromText('Intro\n1. Alpha\n2. Beta', 'auto').length, 1)
  assert.deepEqual(
    batchPromptsFromText('one\ntwo\n\nthree', 'lines').map(item => item.content),
    ['one', 'two', 'three'],
  )
  assert.equal(batchPromptsFromText('only one prompt', 'blank').length, 1)
  assert.deepEqual(batchPromptsFromText('  \n\n  ', 'auto'), [])
})

test('createPrompts adds a validated batch in one write and leaves state untouched on failure', async () => {
  const { store, backend } = await loadClient()
  const beforePuts = backend.calls.filter(call => call.method === 'PUT').length
  const created = await store.createPrompts([
    { title: 'A', content: 'one', category: 'Group', tags: 'x, y', favorite: true },
    { title: 'B', content: 'two' },
  ])
  assert.deepEqual(created, { ok: true, added: 2 })
  assert.equal(backend.calls.filter(call => call.method === 'PUT').length - beforePuts, 1)
  assert.equal(store.getSnapshot().prompts.length, 2)
  assert.equal(store.getSnapshot().prompts[0].category, 'Group')
  assert.deepEqual(store.getSnapshot().prompts[0].tags, ['x', 'y'])
  assert.equal(store.getSnapshot().prompts[0].favorite, true)
  assert.equal(store.getSnapshot().prompts[1].title, 'B')

  const snapshot = store.getSnapshot()
  const failed = await store.createPrompts([
    { title: 'C', content: 'three' },
    { title: '   ', content: 'missing title' },
  ])
  assert.deepEqual(failed, { ok: false, error: 'title' })
  assert.equal(store.getSnapshot(), snapshot)
  assert.equal(backend.getLibrary().prompts.length, 2)
  assert.deepEqual(await store.createPrompts([]), { ok: false, error: 'content' })
})
