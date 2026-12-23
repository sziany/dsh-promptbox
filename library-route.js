import { InvalidLibraryError, normalizeHostLibrary } from './library-store.js'

export const LIBRARY_PATH = '/__dsh_promptbox/api/library'
export const MAX_REQUEST_BYTES = 32 * 1024 * 1024

class RequestBodyError extends Error {
  constructor(code, status) {
    super(code)
    this.name = 'RequestBodyError'
    this.code = code
    this.status = status
  }
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(body)
}

async function readRequestBody(req, limit) {
  const chunks = []
  let total = 0
  try {
    for await (const chunk of req) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
      total += buffer.length
      if (total > limit) throw new RequestBodyError('too-large', 413)
      chunks.push(buffer)
    }
  } catch (error) {
    if (error instanceof RequestBodyError) throw error
    throw new RequestBodyError('unreadable', 400)
  }
  return Buffer.concat(chunks).toString('utf8')
}

/**
 * Owner-only route for reading and replacing the one global prompt library.
 * GET has no side effects; PUT carries a complete validated library, and the
 * file store is the source of durability across DSH Desktop launches.
 */
export function createLibraryRouteHandler(store, options = {}) {
  const maxRequestBytes = options.maxRequestBytes ?? MAX_REQUEST_BYTES
  const onError = typeof options.onError === 'function' ? options.onError : () => {}

  return async function libraryRouteHandler(req, res, peer) {
    if (!peer || peer.principal?.kind !== 'owner') {
      sendJson(res, 403, { error: 'forbidden' })
      return
    }
    try {
      if (req.method === 'GET') {
        const { library, warning } = await store.readLibrary()
        sendJson(res, 200, { library, warning })
        return
      }
      if (req.method === 'PUT') {
        const essence = String(req.headers['content-type'] || '').split(';', 1)[0].trim().toLowerCase()
        if (essence !== 'application/json') {
          sendJson(res, 415, { error: 'unsupported-media-type' })
          return
        }
        let text
        try {
          text = await readRequestBody(req, maxRequestBytes)
        } catch (error) {
          if (error instanceof RequestBodyError) {
            sendJson(res, error.status, { error: error.code })
            return
          }
          throw error
        }
        let payload
        try {
          payload = JSON.parse(text)
        } catch {
          sendJson(res, 400, { error: 'invalid-json' })
          return
        }
        const normalized = normalizeHostLibrary(payload?.library)
        if (normalized === null) {
          sendJson(res, 400, { error: 'invalid-library' })
          return
        }
        if (payload.ifEmpty !== undefined && typeof payload.ifEmpty !== 'boolean') {
          sendJson(res, 400, { error: 'invalid-request' })
          return
        }
        try {
          const result = await store.writeLibrary(normalized, { ifEmpty: payload.ifEmpty === true })
          if (!result.written) {
            sendJson(res, 409, {
              error: 'not-empty',
              library: result.library,
              warning: result.warning,
            })
            return
          }
          sendJson(res, 200, { library: result.library, warning: result.warning })
        } catch (error) {
          if (error instanceof InvalidLibraryError) {
            sendJson(res, 400, { error: 'invalid-library' })
            return
          }
          throw error
        }
        return
      }
      res.setHeader('allow', 'GET, PUT')
      sendJson(res, 405, { error: 'method-not-allowed' })
    } catch (error) {
      onError(error)
      if (!res.headersSent) sendJson(res, 500, { error: 'storage' })
      else res.destroy()
    }
  }
}
