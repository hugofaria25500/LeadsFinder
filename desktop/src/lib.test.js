const test = require('node:test')
const assert = require('node:assert')
const path = require('node:path')
const { getFreePort, resolveInside } = require('./lib')

test('getFreePort returns a usable port number', async () => {
  const port = await getFreePort()
  assert.ok(port > 0 && port < 65536)
})

test('resolveInside maps normal paths and defaults to index.html', () => {
  const root = path.resolve('/app/dist')
  assert.strictEqual(resolveInside(root, '/'), path.join(root, 'index.html'))
  assert.strictEqual(resolveInside(root, '/assets/a.js'), path.join(root, 'assets', 'a.js'))
})

test('resolveInside blocks path traversal', () => {
  const root = path.resolve('/app/dist')
  assert.strictEqual(resolveInside(root, '/../secret.txt'), null)
  assert.strictEqual(resolveInside(root, '/%2e%2e/secret.txt'), null)
})
