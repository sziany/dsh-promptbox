import os from 'node:os'
import path from 'node:path'
import { createFileLibraryStore } from './library-store.js'
import { LIBRARY_PATH, createLibraryRouteHandler } from './library-route.js'

/** The library API needs the local DSH web carrier in every supported profile. */
export const inject = ['webServer']

function expandHomePath(value) {
  if (value === '~') return os.homedir()
  if (value.startsWith('~/') || value.startsWith('~\\')) return path.join(os.homedir(), value.slice(2))
  return value
}

/**
 * Resolve the durable library location. DSH Desktop starts its web host on an
 * ephemeral loopback port, so browser storage cannot be the source of truth.
 * The stable DSH home lives outside that changing origin.
 */
export function resolveLibraryFile(env = process.env) {
  const override = env.DSH_HOME
  const selected = typeof override === 'string' && override.trim().length > 0
    ? override
    : path.join(os.homedir(), '.dsh')
  const home = path.resolve(expandHomePath(selected))
  return path.join(home, 'storages', 'dsh-promptbox', 'library.json')
}

/**
 * Host half of dsh-promptbox: an owner-only same-origin API over one durable,
 * atomically replaced JSON file. The browser half renders the library and owns
 * the composer insertion, but all prompt data round-trips through this route.
 */
export function apply(ctx) {
  const store = createFileLibraryStore(resolveLibraryFile())
  const handler = createLibraryRouteHandler(store, {
    onError(error) {
      ctx.logger?.warn?.('dsh-promptbox library API failed', error)
    },
  })
  ctx.effect(
    () => ctx.webServer.register({
      kind: 'exact',
      path: LIBRARY_PATH,
      auth: 'required',
      handler,
    }),
    `dsh-promptbox: library API (${LIBRARY_PATH})`,
  )
}
