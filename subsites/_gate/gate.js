// 子站登录闸门：整站（页面、css、js、图片、字体）必须先用 iDoris Passport 登录，且邮箱是已验证的 @idoris.ai。
// e.idoris.ai 和 cloud.idoris.ai 各有一个很薄的 worker.js 引用这里；wrangler.jsonc 的 run_worker_first: true 保证所有路径先进来。
// 流程：OIDC 授权码 + PKCE S256（公有客户端，无 client secret），id_token 用 Passport 的 JWKS 验签，然后发 HMAC 签名的会话 cookie。
// 配置或密钥缺失时整站回 500，不放行。这里不写日志，令牌不进响应正文。

const SESSION_COOKIE = '__Host-idoris_gate'
const LOGIN_COOKIE = '__Host-idoris_gate_login'
const SESSION_MAX_AGE = 12 * 3600
const LOGIN_MAX_AGE = 600
const RETURN_MAX = 1500
const SECRET_MIN = 32
const UPSTREAM_TIMEOUT_MS = 10_000
const SCOPE = 'openid email'
/** 创始人要求写死：只有这个域名，精确匹配（子域名、相似域名都不算）。 */
const ALLOWED_EMAIL_RE = /^[^\s@]+@idoris\.ai$/i

const PASSPORT_PATHS = {
  authorize: '/api/auth/oauth2/authorize',
  token: '/api/auth/oauth2/token',
  jwks: '/api/auth/jwks',
}

const encoder = new TextEncoder()

// ---------- 小工具 ----------

function base64url(bytes) {
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64urlDecode(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) throw new Error('not base64url')
  return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
}

function decodeJson(part) {
  const value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(base64urlDecode(part)))
  if (value === null || typeof value !== 'object' || Array.isArray(value)) throw new Error('not an object')
  return value
}

function httpsOrigin(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.origin === value ? value : null
  } catch {
    return null
  }
}

function readConfig(env) {
  const issuer = httpsOrigin(env.PASSPORT_ISSUER)
  const site = httpsOrigin(env.SITE_ORIGIN)
  const clientId = env.PASSPORT_CLIENT_ID
  const secret = env.GATE_SESSION_SECRET
  if (!issuer || !site || !clientId || typeof secret !== 'string' || secret.length < SECRET_MIN) return null
  return { issuer, site, clientId, secret, redirectUri: site + '/auth/callback' }
}

/** 同名 cookie 出现两次时当作没有，不猜哪个是真的。 */
function getCookie(request, name) {
  const values = (request.headers.get('cookie') || '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part.startsWith(name + '='))
  return values.length === 1 ? values[0].slice(name.length + 1) : null
}

function setCookie(name, value, maxAge) {
  return `${name}=${value}; Max-Age=${maxAge}; Path=/; Secure; HttpOnly; SameSite=Lax`
}

const clearCookie = (name) => setCookie(name, '', 0)

/**
 * 登录后回哪里：只接受站内相对路径，其他一律回 /。
 * 规范化之后要再查一次开头：'/.//evil.com' 会被 URL 解析成 '//evil.com'。
 */
export function safeReturnPath(value, site) {
  if (typeof value !== 'string' || value.length > RETURN_MAX) return '/'
  if (!value.startsWith('/') || /[\\\s\u0000-\u001f\u007f]/.test(value)) return '/'
  let url
  try {
    url = new URL(value, site)
  } catch {
    return '/'
  }
  const path = url.pathname + url.search
  if (url.origin !== site || path.startsWith('//') || path.length > RETURN_MAX) return '/'
  return url.pathname === '/auth' || url.pathname.startsWith('/auth/') ? '/' : path
}

// ---------- 签名 cookie ----------

const hmacKey = (secret) => crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])

/** 站点和用途一起进签名：另一个子站的 cookie、登录过程用的 cookie 都不能当会话用。 */
const macInput = (config, purpose, body) => encoder.encode(`${purpose}\n${config.site}\n${body}`)

async function seal(config, purpose, payload) {
  const body = base64url(encoder.encode(JSON.stringify(payload)))
  const mac = await crypto.subtle.sign('HMAC', await hmacKey(config.secret), macInput(config, purpose, body))
  return body + '.' + base64url(new Uint8Array(mac))
}

/** 签名不对、过期、格式不对都返回 null。 */
async function unseal(config, purpose, value, nowSec) {
  if (value === null) return null
  try {
    const [body, mac, extra] = value.split('.')
    if (extra !== undefined) return null
    const ok = await crypto.subtle.verify('HMAC', await hmacKey(config.secret), base64urlDecode(mac), macInput(config, purpose, body))
    if (!ok) return null
    const payload = decodeJson(body)
    return typeof payload.exp === 'number' && payload.exp > nowSec ? payload : null
  } catch {
    return null
  }
}

// ---------- 响应 ----------

/** no-transform：不让 Cloudflare 往页面里注入第三方脚本（两个子站原来的 _headers 就有这个要求）。 */
function withGateHeaders(headers) {
  headers.set('Cache-Control', 'private, no-store, no-transform')
  headers.set('X-Robots-Tag', 'noindex, nofollow')
  return headers
}

function respond(status, body, { cookies = [], headers = {} } = {}) {
  const out = withGateHeaders(new Headers({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...headers }))
  for (const cookie of cookies) out.append('Set-Cookie', cookie)
  return new Response(body, { status, headers: out })
}

const redirect = (location, cookies) => respond(302, null, { cookies, headers: { Location: location } })

// 提示页的样式。内联在页面里，CSP 只放行这一段（按哈希），不放行其他样式、脚本和外部资源。
// 改这里就要同步改 PAGE_CSS_HASH：gate.test.mjs 会核对两者是否一致。
export const PAGE_CSS = `body{margin:0;background:#F4F1EC;color:#09090C;font:16px/1.7 ui-monospace,"SF Mono",Menlo,Consolas,"PingFang SC","Microsoft YaHei",monospace}
main{max-width:520px;margin:12vh auto 0;padding:0 24px}
.brand{font-weight:600;letter-spacing:.04em;margin:0 0 28px}
.brand b{color:#B3261E}
.card{background:#fff;border:1px solid rgba(9,9,12,.14);border-left:4px solid #B3261E;padding:26px 28px 28px}
p{margin:0 0 12px}
.en{color:#4E4D57;font-size:14px}
a{display:inline-block;margin-top:12px;padding:11px 18px;background:#09090C;color:#F4F1EC;text-decoration:none;font-size:14px;font-weight:600}
a:hover,a:focus{background:#B3261E}`
export const PAGE_CSS_HASH = 'sha256-aYt0ALi0MlmZNfR8Ko8uhdnbTGt1oIZXwzu/VXrde4s='

function page(status, zh, en, link, cookies) {
  const html = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>iDoris</title>
<style>${PAGE_CSS}</style>
<main>
<p class="brand"><b>i</b>DORIS</p>
<div class="card">
<p>${zh}</p>
<p class="en" lang="en">${en}</p>
<a href="${link.href}">${link.text}</a>
</div>
</main>
</html>
`
  return respond(status, html, {
    cookies,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': `default-src 'none'; style-src '${PAGE_CSS_HASH}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    },
  })
}

const text = (status, body, headers) => respond(status, body + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headers } })

/** 登录没走完：不说原因，也不自动重试（避免和 Passport 之间无限跳转）。 */
const loginFailed = (status, cookies) =>
  page(status, '登录没有完成，请重试。', 'Sign-in did not complete. Please try again.', { href: '/', text: '重试 / Try again' }, cookies)

// ---------- id_token ----------

/** 通过返回 claims，否则抛错。 */
async function verifyIdToken(idToken, { config, nonce, nowSec, fetchJson }) {
  const parts = idToken.split('.')
  if (parts.length !== 3) throw new Error('malformed')
  const header = decodeJson(parts[0])
  const claims = decodeJson(parts[1])
  // Passport 只用 EdDSA（发现文档 id_token_signing_alg_values_supported）；写死算法，不看令牌自称什么。
  if (header.alg !== 'EdDSA' || typeof header.kid !== 'string' || 'crit' in header) throw new Error('header')

  const jwks = await fetchJson(config.issuer + PASSPORT_PATHS.jwks, { headers: { Accept: 'application/json' } })
  const jwk = jwks.keys.find((key) => key.kid === header.kid && key.kty === 'OKP' && key.crv === 'Ed25519')
  if (!jwk) throw new Error('unknown key')
  const key = await crypto.subtle.importKey('jwk', { kty: 'OKP', crv: 'Ed25519', x: jwk.x }, { name: 'Ed25519' }, false, ['verify'])
  const signed = encoder.encode(parts[0] + '.' + parts[1])
  if (!(await crypto.subtle.verify({ name: 'Ed25519' }, key, base64urlDecode(parts[2]), signed))) throw new Error('signature')

  const audience = Array.isArray(claims.aud) ? claims.aud : [claims.aud]
  if (claims.iss !== config.issuer) throw new Error('iss')
  if (!audience.includes(config.clientId)) throw new Error('aud')
  if ((audience.length > 1 || claims.azp !== undefined) && claims.azp !== config.clientId) throw new Error('azp')
  if (typeof claims.exp !== 'number' || claims.exp <= nowSec) throw new Error('exp')
  if (claims.nonce !== nonce) throw new Error('nonce')
  return claims
}

// ---------- 闸门 ----------

/** 返回 Worker 的 fetch(request, env)。外部依赖可注入，测试换成假的。 */
export function createGate({
  fetch: fetchFn = (input, init) => fetch(input, init),
  now = () => Date.now(),
} = {}) {
  const nowSeconds = () => Math.floor(now() / 1000)
  const random32 = () => base64url(crypto.getRandomValues(new Uint8Array(32)))

  async function fetchJson(url, init) {
    const res = await fetchFn(url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) })
    if (res.status !== 200) throw new Error('upstream status')
    return res.json()
  }

  // GET /auth/login?return=<站内路径>[&switch=1]
  async function login(request, url, config) {
    // 会话过期后，已打开页面的图片、favicon 等子请求也会被带到这里；不让它们覆盖正在进行的登录。
    const dest = request.headers.get('sec-fetch-dest')
    if (dest && dest !== 'document') return text(401, 'Unauthorized')
    const verifier = random32()
    const state = random32()
    const nonce = random32()
    const challenge = await crypto.subtle.digest('SHA-256', encoder.encode(verifier))
    const authorize = new URL(config.issuer + PASSPORT_PATHS.authorize)
    authorize.search = new URLSearchParams({
      response_type: 'code',
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      scope: SCOPE,
      state,
      nonce,
      code_challenge: base64url(new Uint8Array(challenge)),
      code_challenge_method: 'S256',
      // Passport 还留着别的账号的会话时，不带 prompt=login 会直接用那个账号，换不了人。
      ...(url.searchParams.get('switch') === '1' ? { prompt: 'login' } : {}),
    }).toString()
    const pending = await seal(config, 'login', {
      verifier,
      state,
      nonce,
      returnTo: safeReturnPath(url.searchParams.get('return'), config.site),
      exp: nowSeconds() + LOGIN_MAX_AGE,
    })
    return redirect(authorize.toString(), [setCookie(LOGIN_COOKIE, pending, LOGIN_MAX_AGE)])
  }

  // GET /auth/notice?return=<站内路径>：跳去 Passport 之前先说清楚谁能进，免得外部访客登录完才被拒。
  function notice(url, config) {
    const returnTo = safeReturnPath(url.searchParams.get('return'), config.site)
    return page(200, '本站只对 iDoris 内部成员开放，需要用 @idoris.ai 邮箱登录，其他邮箱进不来。', 'This site is for iDoris staff only. Sign in with an @idoris.ai email address; other addresses cannot get in.', {
      href: '/auth/login?return=' + encodeURIComponent(returnTo),
      text: '用 @idoris.ai 邮箱登录 / Sign in with an @idoris.ai email',
    })
  }

  // GET /auth/callback
  async function callback(request, url, config) {
    const query = url.searchParams
    const pending = await unseal(config, 'login', getCookie(request, LOGIN_COOKIE), nowSeconds())
    // state 对不上时不清 cookie：可能是另一个标签页正在登录。
    if (!pending || query.get('state') !== pending.state) return loginFailed(400)
    const done = [clearCookie(LOGIN_COOKIE)]
    // RFC 9207：Passport 会在回调里带 iss，带了就必须是它自己。
    if (query.has('iss') && query.get('iss') !== config.issuer) return loginFailed(400, done)
    const code = query.get('code')
    if (query.has('error') || !code) return loginFailed(400, done)

    let claims
    try {
      const token = await fetchJson(config.issuer + PASSPORT_PATHS.token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: config.redirectUri,
          client_id: config.clientId,
          code_verifier: pending.verifier,
        }).toString(),
      })
      claims = await verifyIdToken(token.id_token, { config, nonce: pending.nonce, nowSec: nowSeconds(), fetchJson })
    } catch {
      return loginFailed(502, done)
    }

    if (claims.email_verified !== true || typeof claims.email !== 'string' || !ALLOWED_EMAIL_RE.test(claims.email)) {
      return page(403, '此账号无权访问。', 'This account does not have access.', { href: '/auth/login?switch=1', text: '换个账号登录 / Use another account' }, [
        ...done,
        clearCookie(SESSION_COOKIE),
      ])
    }
    const session = await seal(config, 'session', { email: claims.email.toLowerCase(), exp: nowSeconds() + SESSION_MAX_AGE })
    return redirect(config.site + safeReturnPath(pending.returnTo, config.site), [...done, setCookie(SESSION_COOKIE, session, SESSION_MAX_AGE)])
  }

  // POST /auth/logout：只清本站会话，不退出 Passport。
  function logout(request, config) {
    // 页面是 Referrer-Policy: no-referrer，表单提交的 Origin 会是 "null"，所以也认浏览器自己加的 Sec-Fetch-Site。
    if (request.headers.get('origin') !== config.site && request.headers.get('sec-fetch-site') !== 'same-origin') return text(403, 'Forbidden')
    return page(200, '已退出。', 'Signed out.', { href: '/', text: '重新登录 / Sign in' }, [clearCookie(SESSION_COOKIE), clearCookie(LOGIN_COOKIE)])
  }

  return async function handle(request, env) {
    const config = readConfig(env)
    if (!config) return text(500, 'Server misconfigured')
    const url = new URL(request.url)
    const { method } = request

    if (url.pathname === '/auth/login') return method === 'GET' ? login(request, url, config) : text(405, 'Method not allowed', { Allow: 'GET' })
    if (url.pathname === '/auth/notice') return method === 'GET' ? notice(url, config) : text(405, 'Method not allowed', { Allow: 'GET' })
    if (url.pathname === '/auth/callback') return method === 'GET' ? callback(request, url, config) : text(405, 'Method not allowed', { Allow: 'GET' })
    if (url.pathname === '/auth/logout') return method === 'POST' ? logout(request, config) : text(405, 'Method not allowed', { Allow: 'POST' })

    const session = await unseal(config, 'session', getCookie(request, SESSION_COOKIE), nowSeconds())
    if (!session) {
      if (method !== 'GET' && method !== 'HEAD') return text(401, 'Unauthorized')
      const target = safeReturnPath(url.pathname + url.search, config.site)
      return redirect(config.site + '/auth/notice?return=' + encodeURIComponent(target))
    }

    const asset = await env.ASSETS.fetch(request)
    const res = new Response(asset.body, asset)
    withGateHeaders(res.headers)
    return res
  }
}
