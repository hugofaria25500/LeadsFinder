// Small pure helpers used by main.js (kept separate so they can be unit-tested without Electron).
const net = require('node:net')
const path = require('node:path')

/** Asks the OS for a free TCP port (listen on port 0, read the port, close). */
function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.once('error', reject)
    // 127.0.0.1 only: same interface the backend will bind to.
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      server.close(() => resolve(port))
    })
  })
}

/**
 * SECURITY: maps a URL path onto a file inside `root`.
 * Returns null if the result would escape `root` (e.g. "/../../secret"), so the app:// protocol
 * can never be used to read arbitrary files.
 */
function resolveInside(root, urlPath) {
  const relative = decodeURIComponent(urlPath).replace(/^\/+/, '') || 'index.html'
  const full = path.resolve(root, relative)
  return full.startsWith(path.resolve(root) + path.sep) ? full : null
}

/** Polls the backend health endpoint until it answers 200, or throws after `timeoutMs`. */
async function waitForBackend(baseUrl, token, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/api/health`, { headers: { 'X-Api-Token': token } })
      if (res.ok) return
    } catch {
      // backend not listening yet: ignore and retry
    }
    await new Promise((r) => setTimeout(r, 300))
  }
  throw new Error('Backend did not start in time')
}

module.exports = { getFreePort, resolveInside, waitForBackend }
