import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  InvalidLibraryError,
  createFileLibraryStore,
  normalizeHostLibrary,
} from '../library-store.js'
import { LIBRARY_PATH, createLibraryRouteHandler } from '../library-route.js'
import { resolveLibraryFile } from '../index.js'

function prompt(extra = {}) {
  return {
    id: 'p1',
    title: 'Weekly report',
    content: 'Write a concise weekly report.',
    category: 'Work',
    tags: ['writing', 'weekly'],
    favorite: true,
    createdAt: 1000,
    updatedAt: 1000,
    lastUsedAt: null,
    useCount: 0,
    ...extra,
  }
}

function library(...prompts) {
  return { version: 1, prompts }
}

async function createTempStore() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'dshpb-store-'))
  const file = path.join(dir, 'library.json')
  return { dir, file, store: createFileLibraryStore(file) }
}

async function listen(handler) {
  const server = createServer(handler)
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  const address = server.address()
  return {
    url: `http://127.0.0.1:${address.port}`,
    async close() {
      await new Promise(resolve => server.close(resolve))
      server.closeAllConnections?.()
    },
  }
}

test('host normalization validates shape and strips unknown fields', () => {
  const normalized = normalizeHostLibrary({ ...library(prompt({ unknown: 'drop me' })), extra: true })
  assert.ok(normalized)
  assert.equal(normalized.version, 1)
  assert.equal(normalized.extra, undefined)
  assert.equal(normalized.prompts[0].unknown, undefined)
  assert.equal(normalized.prompts[0].title, 'Weekly report')
  assert.deepEqual(normalized.prompts[0].tags, ['writing', 'weekly'])

  assert.equal(normalizeHostLibrary(null), null)
  assert.equal(normalizeHostLibrary(library(prompt({ title: '   ' }))), null)
  assert.equal(normalizeHostLibrary(library(prompt({ content: '  ' }))), null)
  assert.equal(normalizeHostLibrary(library(prompt({ favorite: 'yes' }))), null)
  assert.equal(normalizeHostLibrary(library(prompt({ content: 'x'.repeat(200001) }))), null)
  assert.equal(normalizeHostLibrary(library(prompt(), prompt({ id: 'p1' }))), null)
})

test('the Host data file uses the stable DSH home instead of the browser origin', () => {
  assert.equal(
    resolveLibraryFile({ DSH_HOME: '/tmp/dsh-home' }),
    path.join('/tmp/dsh-home', 'storages', 'dsh-promptbox', 'library.json'),
  )
  assert.equal(
    resolveLibraryFile({ DSH_HOME: '   ' }),
    path.join(os.homedir(), '.dsh', 'storages', 'dsh-promptbox', 'library.json'),
  )
  assert.equal(
    resolveLibraryFile({ DSH_HOME: '~/custom-dsh-home' }),
    path.join(os.homedir(), 'custom-dsh-home', 'storages', 'dsh-promptbox', 'library.json'),
  )
})

test('file library store writes atomically, survives a new store instance, and files stay private', async () => {
  const { dir, file, store } = await createTempStore()
  try {
    assert.deepEqual(await store.readLibrary(), { library: library(), warning: false })
    await store.writeLibrary(library(prompt()))
    assert.deepEqual(await store.readLibrary(), { library: library(prompt()), warning: false })

    const restarted = createFileLibraryStore(file)
    assert.deepEqual(await restarted.readLibrary(), { library: library(prompt()), warning: false })
    const saved = JSON.parse(await fs.readFile(file, 'utf8'))
    assert.equal(saved.version, 1)
    assert.equal(saved.prompts[0].title, 'Weekly report')
    const directoryEntries = await fs.readdir(dir)
    assert.deepEqual(directoryEntries, ['library.json'])
    if (process.platform !== 'win32') {
      assert.equal((await fs.stat(file)).mode & 0o777, 0o600)
      assert.equal((await fs.stat(dir)).mode & 0o777, 0o700)
    }
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})

test('unreadable data is preserved as a backup and becomes a warned empty library', async () => {
  const { dir, file, store } = await createTempStore()
  try {
    await fs.writeFile(file, '{not-json', 'utf8')
    assert.deepEqual(await store.readLibrary(), { library: library(), warning: true })
    const entries = await fs.readdir(dir)
    const backup = entries.find(name => name.startsWith('library.json.corrupt-'))
    assert.ok(backup, 'a corrupt-file backup should exist')
    assert.equal(await fs.readFile(path.join(dir, backup), 'utf8'), '{not-json')
    await assert.rejects(fs.access(file))

    const restarted = createFileLibraryStore(file)
    assert.deepEqual(await restarted.readLibrary(), { library: library(), warning: true })

    await restarted.writeLibrary(library(prompt({ id: 'fresh', title: 'Fresh' })))
    const afterSave = createFileLibraryStore(file)
    assert.equal((await afterSave.readLibrary()).warning, false)
    assert.equal((await afterSave.readLibrary()).library.prompts[0].title, 'Fresh')
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})

test('conditional writes refuse to replace a library that is no longer empty', async () => {
  const { dir, store } = await createTempStore()
  try {
    await store.writeLibrary(library(prompt()))
    const result = await store.writeLibrary(library(prompt({ id: 'other', title: 'Do not replace' })), { ifEmpty: true })
    assert.equal(result.written, false)
    assert.equal(result.library.prompts[0].title, 'Weekly report')
    assert.equal((await store.readLibrary()).library.prompts[0].title, 'Weekly report')
    assert.equal((await store.readLibrary()).library.prompts.length, 1)
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})

test('invalid writes are rejected without replacing the last good library', async () => {
  const { dir, store } = await createTempStore()
  try {
    await store.writeLibrary(library(prompt()))
    await assert.rejects(store.writeLibrary(library(prompt({ title: '' }))), InvalidLibraryError)
    assert.equal((await store.readLibrary()).library.prompts[0].title, 'Weekly report')
  } finally {
    await fs.rm(dir, { recursive: true, force: true })
  }
})

test('owner-only route round-trips a library and rejects invalid requests', async () => {
  const { dir, file, store } = await createTempStore()
  let peer = { principal: { kind: 'owner' } }
  const handler = createLibraryRouteHandler(store, { maxRequestBytes: 2048 })
  const server = await listen((req, res) => { handler(req, res, peer).catch(() => res.destroy()) })
  try {
    const url = server.url + LIBRARY_PATH
    let response = await fetch(url)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    assert.deepEqual(await response.json(), { library: library(), warning: false })

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ library: library(prompt()) }),
    })
    assert.equal(response.status, 200)
    assert.equal((await response.json()).library.prompts[0].title, 'Weekly report')
    assert.equal(JSON.parse(await fs.readFile(file, 'utf8')).prompts[0].title, 'Weekly report')

    response = await fetch(url)
    assert.equal((await response.json()).library.prompts[0].id, 'p1')

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        library: library(prompt({ id: 'other', title: 'Do not replace' })),
        ifEmpty: true,
      }),
    })
    assert.equal(response.status, 409)
    const conflict = await response.json()
    assert.equal(conflict.error, 'not-empty')
    assert.equal(conflict.library.prompts[0].id, 'p1')
    assert.equal((await store.readLibrary()).library.prompts[0].id, 'p1')

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ library: library(), ifEmpty: 'yes' }),
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'invalid-request' })

    peer = { principal: { kind: 'visitor' } }
    response = await fetch(url)
    assert.equal(response.status, 403)
    peer = { principal: { kind: 'owner' } }

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ library: library() }),
    })
    assert.equal(response.status, 415)

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ library: library(prompt({ title: '' })) }),
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'invalid-library' })

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: '{bad',
    })
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'invalid-json' })

    response = await fetch(url, { method: 'POST' })
    assert.equal(response.status, 405)
    assert.equal(response.headers.get('allow'), 'GET, PUT')
    assert.deepEqual(await response.json(), { error: 'method-not-allowed' })

    response = await fetch(url, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: 'x'.repeat(4096),
    })
    assert.equal(response.status, 413)
    assert.deepEqual(await response.json(), { error: 'too-large' })
  } finally {
    await server.close()
    await fs.rm(dir, { recursive: true, force: true })
  }
})
