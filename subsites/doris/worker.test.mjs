// node --test subsites/doris/worker.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './public/_worker.js'

const env = (extra) => ({
  PASSPORT_ISSUER: 'https://passport.idoris.ai',
  PASSPORT_CLIENT_ID: 'idoris-subsites-web',
  SITE_ORIGIN: 'https://doris.idoris.ai',
  GATE_SESSION_SECRET: 'x'.repeat(40),
  ASSETS: { fetch: async () => new Response('page') },
  ...extra,
})
const get = (path) => new Request('https://doris.idoris.ai' + path)

test('gated by default: a visitor who is not signed in is sent to the notice, for pages and files alike', async () => {
  for (const flag of [undefined, 'false', '', 'TRUE', '1']) {
    for (const path of ['/', '/site.css', '/_worker.js']) {
      const res = await worker.fetch(get(path), env({ SITE_PUBLIC: flag }))
      assert.equal(res.status, 302, `${flag} ${path}`)
      assert.match(res.headers.get('location'), /^https:\/\/doris\.idoris\.ai\/auth\/notice\?return=/)
    }
  }
})

test('SITE_PUBLIC "true" serves the files without sign-in', async () => {
  const res = await worker.fetch(get('/'), env({ SITE_PUBLIC: 'true' }))
  assert.equal(res.status, 200)
  assert.equal(await res.text(), 'page')
})

test('gated and misconfigured: nothing is served', async () => {
  const res = await worker.fetch(get('/'), env({ GATE_SESSION_SECRET: undefined }))
  assert.equal(res.status, 500)
})
