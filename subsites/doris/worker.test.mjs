// node --test subsites/doris/worker.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './public/_worker.js'

const env = (extra) => ({
  PASSPORT_ISSUER: 'https://passport.idoris.ai',
  PASSPORT_CLIENT_ID: 'idoris-subsites-web',
  SITE_ORIGIN: 'https://agent24.idoris.ai',
  GATE_SESSION_SECRET: 'x'.repeat(40),
  ASSETS: { fetch: async () => new Response('page') },
  ...extra,
})
const get = (path) => new Request('https://agent24.idoris.ai' + path)

test('gated by default: a visitor who is not signed in is sent to the notice, for pages and files alike', async () => {
  for (const flag of [undefined, 'false', '', 'TRUE', '1']) {
    for (const path of ['/', '/site.css', '/_worker.js']) {
      const res = await worker.fetch(get(path), env({ SITE_PUBLIC: flag }))
      assert.equal(res.status, 302, `${flag} ${path}`)
      assert.match(res.headers.get('location'), /^https:\/\/agent24\.idoris\.ai\/auth\/notice\?return=/)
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

test('/internal/ stays behind sign-in even when the site is public', async () => {
  for (const path of ['/internal', '/internal/', '/internal/data-protection/', '/internal/data-protection/page.css', '/Internal/data-protection/', '//internal/data-protection/', '/%69nternal/data-protection/', '/internal%2Fdata-protection/', '/\\internal/x', '/internal/%E0%A4%A', '/x%2f..%2finternal/data-protection/', '/x%2F..%5Cinternal/data-protection/']) {
    const res = await worker.fetch(get(path), env({ SITE_PUBLIC: 'true' }))
    assert.notEqual(res.status, 200, path)
    assert.notEqual(await res.text(), 'page', path)
  }
  const res = await worker.fetch(get('/internal/data-protection/'), env({ SITE_PUBLIC: 'true' }))
  assert.equal(res.status, 302)
  assert.match(res.headers.get('location'), /\/auth\/notice\?return=%2Finternal%2Fdata-protection%2F$/)
  const open = await worker.fetch(get('/internals-of-agent24/'), env({ SITE_PUBLIC: 'true' }))
  assert.equal(await open.text(), 'page')
})

test('public site with the secret missing: public pages still load, /internal/ serves nothing', async () => {
  const e = env({ SITE_PUBLIC: 'true', GATE_SESSION_SECRET: undefined })
  assert.equal((await worker.fetch(get('/'), e)).status, 200)
  assert.equal((await worker.fetch(get('/internal/data-protection/'), e)).status, 500)
})

test('public site: /auth/ still goes to the gate, so sign-in for /internal/ works', async () => {
  const res = await worker.fetch(get('/auth/notice?return=%2Finternal%2Fdata-protection%2F'), env({ SITE_PUBLIC: 'true' }))
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.notEqual(html, 'page')
  assert.match(html, /@idoris\.ai/)
  const page = await worker.fetch(get('/authors/'), env({ SITE_PUBLIC: 'true' }))
  assert.equal(await page.text(), 'page')
})

test('the old domain redirects to the new one with the same path, signed in or not, public or not', async () => {
  for (const flag of ['true', 'false']) {
    for (const path of ['/', '/internal/data-protection/', '/auth/callback?code=x&state=y', '/site.css']) {
      const res = await worker.fetch(new Request('https://doris.idoris.ai' + path), env({ SITE_PUBLIC: flag }))
      assert.equal(res.status, 301, path)
      assert.equal(res.headers.get('location'), 'https://agent24.idoris.ai' + path)
    }
  }
})
