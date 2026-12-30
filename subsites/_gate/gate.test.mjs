// 登录闸门测试：node --test subsites/_gate/gate.test.mjs
// 不联网。假的 Passport 在本进程里签发真的 Ed25519 id_token，并像真的一样核对 PKCE、client_id 和 redirect_uri。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createGate, safeReturnPath, PAGE_CSS, PAGE_CSS_HASH } from './gate.js'

const ISSUER = 'https://passport.idoris.ai'
const SITE = 'https://e.idoris.ai'
const CLIENT = 'idoris-subsites-web'
const START = Date.UTC(2026, 11, 25)
const HOUR = 3600_000

const b64 = (data) => Buffer.from(data).toString('base64url')
const newKey = () => crypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])
const passportKey = await newKey()
const strangerKey = await newKey()

async function jwt(header, claims, key) {
  const signed = b64(JSON.stringify(header)) + '.' + b64(JSON.stringify(claims))
  return signed + '.' + b64(await crypto.subtle.sign('Ed25519', key.privateKey, Buffer.from(signed)))
}

/** 一套假环境：时钟、Passport、静态资源、浏览器 cookie。 */
function setup({ claims = {}, header = {}, signWith = passportKey, tokenStatus = 200, env: envOverrides = {}, site = SITE } = {}) {
  const world = { now: START, served: [], upstream: [], grant: null, jar: new Map() }
  const env = {
    PASSPORT_ISSUER: ISSUER,
    PASSPORT_CLIENT_ID: CLIENT,
    SITE_ORIGIN: site,
    GATE_SESSION_SECRET: 'test-only-secret-0123456789abcdef-0123456789',
    ASSETS: {
      async fetch(request) {
        world.served.push(new URL(request.url).pathname)
        return new Response('SECRET CONTENT', { headers: { 'Cache-Control': 'public, max-age=3600', 'Content-Security-Policy': "default-src 'self'" } })
      },
    },
    ...envOverrides,
  }
  const gate = createGate({
    now: () => world.now,
    async fetch(url, init) {
      world.upstream.push(url)
      if (url === ISSUER + '/api/auth/jwks') {
        const { kty, crv, x } = await crypto.subtle.exportKey('jwk', passportKey.publicKey)
        return Response.json({ keys: [{ kty, crv, x, alg: 'EdDSA', kid: 'k1' }] })
      }
      assert.equal(url, ISSUER + '/api/auth/oauth2/token')
      if (tokenStatus !== 200) return Response.json({ error: 'invalid_grant' }, { status: tokenStatus })
      const form = new URLSearchParams(init.body)
      assert.equal(form.get('grant_type'), 'authorization_code')
      assert.equal(form.get('client_id'), CLIENT)
      assert.equal(form.get('code'), 'the-code')
      assert.equal(form.get('redirect_uri'), world.grant.get('redirect_uri'))
      const challenge = b64(await crypto.subtle.digest('SHA-256', Buffer.from(form.get('code_verifier'))))
      assert.equal(challenge, world.grant.get('code_challenge'))
      const nowSec = Math.floor(world.now / 1000)
      const body = {
        iss: ISSUER, aud: CLIENT, sub: 'user-1', iat: nowSec, exp: nowSec + 3600,
        nonce: world.grant.get('nonce'), email: 'jason@idoris.ai', email_verified: true, ...claims,
      }
      return Response.json({ id_token: await jwt({ alg: 'EdDSA', kid: 'k1', ...header }, body, signWith) })
    },
  })

  world.request = async (path, { method = 'GET', headers = {}, cookies = true } = {}) => {
    const all = new Headers(headers)
    if (cookies && world.jar.size) all.set('cookie', [...world.jar].map(([k, v]) => k + '=' + v).join('; '))
    const res = await gate(new Request(path.startsWith('https:') ? path : site + path, { method, headers: all }), env)
    assert.match(res.headers.get('cache-control'), /private, no-store/)
    assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow')
    for (const line of res.headers.getSetCookie()) {
      const [, name, value, attributes] = /^([^=]+)=([^;]*); (.*)$/.exec(line)
      assert.match(name, /^__Host-/)
      assert.match(attributes, /^Max-Age=\d+; Path=\/; Secure; HttpOnly; SameSite=Lax$/)
      if (attributes.startsWith('Max-Age=0;')) world.jar.delete(name)
      else world.jar.set(name, value)
    }
    return res
  }
  world.startLogin = async (path = '/auth/login') => {
    const res = await world.request(path)
    assert.equal(res.status, 302)
    const target = new URL(res.headers.get('location'))
    assert.equal(target.origin + target.pathname, ISSUER + '/api/auth/oauth2/authorize')
    world.grant = target.searchParams
    return target.searchParams
  }
  world.finishLogin = (extra = {}) =>
    world.request('/auth/callback?' + new URLSearchParams({ code: 'the-code', state: world.grant.get('state'), iss: ISSUER, ...extra }))
  world.signIn = async (path) => {
    await world.startLogin(path)
    return world.finishLogin()
  }
  return world
}

const SESSION = '__Host-idoris_gate'
const LOGIN = '__Host-idoris_gate_login'

async function assertNoSession(world, res, status) {
  assert.equal(res.status, status)
  assert.ok(!world.jar.has(SESSION))
  assert.equal((await world.request('/')).status, 302)
  assert.deepEqual(world.served, [])
}

test('未登录的 GET 和 HEAD 重定向到登录前提示页，并记住原路径', async () => {
  const world = setup()
  for (const method of ['GET', 'HEAD']) {
    const res = await world.request('/bot/food/?lang=zh', { method })
    assert.equal(res.status, 302)
    assert.equal(res.headers.get('location'), SITE + '/auth/notice?return=' + encodeURIComponent('/bot/food/?lang=zh'))
  }
  assert.deepEqual(world.served, [])
})

test('登录前提示页：先说明只接受 @idoris.ai 邮箱，再给登录链接；不发起登录，不给内容', async () => {
  const world = setup()
  const res = await world.request('/auth/notice?return=' + encodeURIComponent('/bot/food/?lang=zh'))
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('set-cookie'), null)
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, nofollow')
  const html = await res.text()
  assert.match(html, /@idoris\.ai/)
  assert.match(html, /href="\/auth\/login\?return=%2Fbot%2Ffood%2F%3Flang%3Dzh"/)
  for (const value of ['https://evil.com', '//evil.com', '"><script>alert(1)</script>']) {
    const bad = await (await world.request('/auth/notice?return=' + encodeURIComponent(value))).text()
    assert.match(bad, /href="\/auth\/login\?return=%2F"/, value)
    assert.doesNotMatch(bad, /evil|<script/, value)
  }
  assert.equal((await world.request('/auth/notice', { method: 'POST' })).status, 405)
  assert.deepEqual(world.served, [])
})

test('未登录拿不到任何静态资源', async () => {
  const world = setup()
  for (const path of ['/style.css', '/app.js', '/assets/team.webp', '/assets/geist.ttf', '/index.html', '/_headers', '/auth', '/auth/other', '/%61uth/login', '//x', '/auth/login/']) {
    const res = await world.request(path)
    assert.equal(res.status, 302, path)
    assert.equal(await res.text(), '', path)
  }
  assert.deepEqual(world.served, [])
})

test('未登录的非 GET/HEAD 请求返回 401，不重定向', async () => {
  const world = setup()
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) {
    const res = await world.request('/', { method })
    assert.equal(res.status, 401)
    assert.equal(res.headers.get('location'), null)
  }
  assert.deepEqual(world.served, [])
})

test('授权请求带 state、nonce、PKCE S256，参数和 Passport 登记的一致', async () => {
  const world = setup()
  const first = Object.fromEntries(await world.startLogin())
  const second = Object.fromEntries(await world.startLogin())
  assert.equal(first.response_type, 'code')
  assert.equal(first.client_id, CLIENT)
  assert.equal(first.redirect_uri, SITE + '/auth/callback')
  assert.equal(first.scope, 'openid email')
  assert.equal(first.code_challenge_method, 'S256')
  assert.equal(first.prompt, undefined)
  for (const name of ['state', 'nonce', 'code_challenge']) {
    assert.match(first[name], /^[A-Za-z0-9_-]{43}$/)
    assert.notEqual(first[name], second[name])
  }
  assert.equal((await world.startLogin('/auth/login?switch=1')).get('prompt'), 'login')
})

test('@idoris.ai 已验证邮箱：登录成功，回到原路径，内容带闸门响应头', async () => {
  const world = setup()
  const res = await world.signIn('/auth/login?return=' + encodeURIComponent('/bot/food/?lang=zh'))
  assert.equal(res.status, 302)
  assert.equal(res.headers.get('location'), SITE + '/bot/food/?lang=zh')
  assert.ok(!world.jar.has(LOGIN))
  assert.match(res.headers.getSetCookie().join('\n'), new RegExp(SESSION + '=[^;]+; Max-Age=43200;'))
  const page = await world.request('/style.css')
  assert.equal(page.status, 200)
  assert.equal(await page.text(), 'SECRET CONTENT')
  assert.equal(page.headers.get('content-security-policy'), "default-src 'self'")
  assert.deepEqual(world.served, ['/style.css'])
})

test('邮箱大小写不影响', async () => {
  assert.equal((await setup({ claims: { email: 'Jason@iDoris.AI' } }).signIn()).status, 302)
})

test('state 不匹配或缺失：拒绝，不换票', async () => {
  for (const extra of [{ state: 'wrong' }, { state: '' }]) {
    const world = setup()
    await world.startLogin()
    const res = await world.finishLogin(extra)
    assert.deepEqual(world.upstream, [])
    await assertNoSession(world, res, 400)
  }
})

test('没有登录 cookie、登录 cookie 过期、回调重放：拒绝', async () => {
  const noCookie = setup()
  await noCookie.startLogin()
  noCookie.jar.clear()
  await assertNoSession(noCookie, await noCookie.finishLogin(), 400)

  const late = setup()
  await late.startLogin()
  late.now += 601_000
  await assertNoSession(late, await late.finishLogin(), 400)

  const replay = setup()
  assert.equal((await replay.signIn()).status, 302)
  replay.jar.delete(SESSION)
  await assertNoSession(replay, await replay.finishLogin(), 400)
})

test('回调带错误或别的 iss：拒绝，不换票', async () => {
  for (const extra of [{ error: 'access_denied' }, { iss: 'https://evil.example' }, { code: '' }]) {
    const world = setup()
    await world.startLogin()
    const res = await world.finishLogin(extra)
    assert.deepEqual(world.upstream, [])
    await assertNoSession(world, res, 400)
  }
})

const nowSec = Math.floor(START / 1000)
for (const [name, options] of Object.entries({
  'nonce 不匹配': { claims: { nonce: 'other' } },
  'nonce 缺失': { claims: { nonce: undefined } },
  'iss 不对': { claims: { iss: 'https://evil.example' } },
  'aud 是别的客户端': { claims: { aud: 'pilothouse-cloud-console' } },
  'aud 有多个而 azp 不是本站': { claims: { aud: [CLIENT, 'other'], azp: 'other' } },
  '已过期': { claims: { exp: nowSec } },
  '没有 exp': { claims: { exp: undefined } },
  '签名来自别的密钥': { signWith: strangerKey },
  'kid 不认识': { header: { kid: 'k2' } },
  'alg 为 none': { header: { alg: 'none' } },
  'alg 为 HS256': { header: { alg: 'HS256' } },
  '令牌端点报错': { tokenStatus: 400 },
})) {
  test('id_token 被拒：' + name, async () => {
    const world = setup(options)
    await assertNoSession(world, await world.signIn(), 502)
  })
}

test('非 @idoris.ai 邮箱返回 403，页面不透露邮箱和规则', async () => {
  for (const email of ['a@gmail.com', 'a@idoris.ai.evil.com', 'a@evilidoris.ai', 'a@sub.idoris.ai', 'a@idorisxai', 'a@evil.com@idoris.ai', '@idoris.ai', 'a@idoris.ai\n', 'a@idorıs.ai', undefined, ['a@idoris.ai']]) {
    const world = setup({ claims: { email } })
    const res = await world.signIn()
    const html = await res.text()
    assert.match(html, /此账号无权访问。/)
    assert.match(html, /This account does not have access\./)
    assert.doesNotMatch(html, /@|idoris\.ai/)
    await assertNoSession(world, res, 403)
  }
})

test('未验证邮箱返回 403', async () => {
  for (const email_verified of [false, undefined, 'true', 1]) {
    const world = setup({ claims: { email_verified } })
    await assertNoSession(world, await world.signIn(), 403)
  }
})

test('换成无权账号登录后，原来的会话也清掉', async () => {
  const claims = {}
  const world = setup({ claims })
  await world.signIn()
  assert.ok(world.jar.has(SESSION))
  claims.email = 'a@gmail.com'
  await assertNoSession(world, await world.signIn('/auth/login?switch=1'), 403)
})

test('篡改或挪用的会话 cookie 被拒', async () => {
  const world = setup()
  await world.startLogin()
  const loginCookie = world.jar.get(LOGIN)
  await world.finishLogin()
  const good = world.jar.get(SESSION)
  const [body, mac] = good.split('.')
  const forged = b64(JSON.stringify({ email: 'jason@idoris.ai', exp: nowSec + 10 ** 9 }))
  const flipped = (mac[0] === 'A' ? 'B' : 'A') + mac.slice(1)
  for (const value of [forged + '.' + mac, body + '.' + flipped, body, body + '.', '.' + mac, good + '.x', '', '%%%.%%%', loginCookie]) {
    const res = await world.request('/', { cookies: false, headers: { cookie: SESSION + '=' + value } })
    assert.equal(res.status, 302, value)
  }
  const twice = await world.request('/', { cookies: false, headers: { cookie: `${SESSION}=${good}; ${SESSION}=${good}` } })
  assert.equal(twice.status, 302)
  assert.deepEqual(world.served, [])

  // 同一密钥下，e 站的会话不能拿去 cloud 站；换了密钥，旧会话作废。
  const cloud = setup({ site: 'https://cloud.idoris.ai' })
  assert.equal((await cloud.request('/', { headers: { cookie: SESSION + '=' + good } })).status, 302)
  const rotated = setup({ env: { GATE_SESSION_SECRET: 'another-secret-0123456789abcdef-0123456789' } })
  assert.equal((await rotated.request('/', { headers: { cookie: SESSION + '=' + good } })).status, 302)
  assert.deepEqual([...cloud.served, ...rotated.served], [])
})

test('会话 12 小时后过期，由服务端判断', async () => {
  const world = setup()
  await world.signIn()
  world.now = START + 12 * HOUR - 1000
  assert.equal((await world.request('/')).status, 200)
  world.now = START + 12 * HOUR
  assert.equal((await world.request('/')).status, 302)
  assert.deepEqual(world.served, ['/'])
})

test('开放重定向被拒，一律回首页', async () => {
  const evil = ['https://evil.com', '//evil.com', '/\\evil.com', '\\\\evil.com', '/.//evil.com', '/a/..//evil.com', '/\t/evil.com', 'javascript:alert(1)', 'evil.com', '', '/auth/login', '/x/../auth/logout', '/' + 'a'.repeat(3000)]
  for (const value of evil) {
    assert.equal(safeReturnPath(value, SITE), '/', value)
    const res = await setup().signIn('/auth/login?return=' + encodeURIComponent(value))
    assert.equal(res.headers.get('location'), SITE + '/', value)
  }
  assert.equal(safeReturnPath(null, SITE), '/')
  assert.equal(safeReturnPath('/a?next=https://evil.com', SITE), '/a?next=https://evil.com')
  const direct = await setup().request(SITE + '//evil.com')
  assert.equal(direct.headers.get('location'), SITE + '/auth/notice?return=%2F')
})

test('子请求不会覆盖正在进行的登录', async () => {
  const world = setup()
  await world.startLogin()
  const before = world.jar.get(LOGIN)
  assert.equal((await world.request('/auth/login?return=/favicon.ico', { headers: { 'sec-fetch-dest': 'image' } })).status, 401)
  assert.equal(world.jar.get(LOGIN), before)
  assert.equal((await world.finishLogin()).status, 302)
})

test('POST /auth/logout 清掉会话；跨站和 GET 不行', async () => {
  const world = setup()
  await world.signIn()
  assert.equal((await world.request('/auth/logout')).status, 405)
  for (const headers of [{}, { origin: 'https://evil.com' }, { origin: 'https://my.idoris.ai', 'sec-fetch-site': 'same-site' }]) {
    assert.equal((await world.request('/auth/logout', { method: 'POST', headers })).status, 403)
  }
  assert.ok(world.jar.has(SESSION))
  const res = await world.request('/auth/logout', { method: 'POST', headers: { origin: SITE } })
  assert.match(res.headers.getSetCookie().join('\n'), new RegExp(SESSION + '=; Max-Age=0;'))
  await assertNoSession(world, res, 200)

  await world.signIn()
  await world.request('/auth/logout', { method: 'POST', headers: { origin: 'null', 'sec-fetch-site': 'same-origin' } })
  assert.ok(!world.jar.has(SESSION))
})

test('密钥或配置缺失时整站 500，不放行', async () => {
  for (const env of [{ GATE_SESSION_SECRET: undefined }, { GATE_SESSION_SECRET: 'short' }, { PASSPORT_CLIENT_ID: '' }, { PASSPORT_ISSUER: 'http://passport.idoris.ai' }, { SITE_ORIGIN: undefined }]) {
    const world = setup({ env })
    for (const path of ['/', '/style.css', '/auth/login']) assert.equal((await world.request(path)).status, 500)
    assert.deepEqual(world.served, [])
  }
})

test('两个子站的 wrangler 配置：所有路径先进闸门，没有旁路域名', () => {
  for (const [dir, site] of [['e', SITE], ['cloud', 'https://cloud.idoris.ai']]) {
    const raw = readFileSync(new URL(`../${dir}/wrangler.jsonc`, import.meta.url), 'utf8')
    const config = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ''))
    assert.equal(config.main, './worker.js')
    assert.equal(config.assets.binding, 'ASSETS')
    assert.equal(config.assets.run_worker_first, true)
    assert.equal(config.workers_dev, false)
    assert.equal(config.preview_urls, false)
    assert.deepEqual(config.vars, { PASSPORT_ISSUER: ISSUER, PASSPORT_CLIENT_ID: CLIENT, SITE_ORIGIN: site })
  }
})

test('提示页：内联样式的哈希与 CSP 一致，除这段样式外什么都不放行', async () => {
  assert.equal(PAGE_CSS_HASH, 'sha256-' + createHash('sha256').update(PAGE_CSS).digest('base64'))
  const world = setup()
  const res = await world.request('/auth/notice?return=%2F')
  const csp = res.headers.get('content-security-policy')
  assert.equal(csp, `default-src 'none'; style-src '${PAGE_CSS_HASH}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`)
  const html = await res.text()
  assert.equal(html.match(/<style>([\s\S]*?)<\/style>/)[1], PAGE_CSS)
  assert.doesNotMatch(html, /<script|<link|<img|url\(|@import|style=/)
})
