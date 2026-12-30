import { createGate } from '../../_gate/gate.js'

const gate = createGate()

/**
 * /internal/ 下是内部设计页：整站公开之后也始终要登录。
 * 路径先解码、转小写、按斜杠拆段再判断，免得用 %69nternal、/Internal、//internal、%2f..%2f 绕过；
 * 解码失败的路径一律按内部处理。/auth/ 是登录流程本身，也交给闸门。
 */
export function alwaysGated(url) {
  let path
  try {
    path = decodeURIComponent(new URL(url).pathname)
  } catch {
    return true
  }
  const segments = path.toLowerCase().split(/[\\/]+/).filter(Boolean)
  // 解码后任何一段是 internal 就算内部：/x%2f..%2finternal/ 解码成 /x/../internal/，不去猜资源服务怎么处理 ..
  return segments.includes('internal') || segments[0] === 'auth'
}

// 2026-12-30 起域名改为 agent24.idoris.ai；旧域名上的任何请求都原路径跳到新域名，不在旧域名上发起登录。
const OLD_HOST = 'doris.idoris.ai'

export default {
  fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === OLD_HOST) return Response.redirect('https://agent24.idoris.ai' + url.pathname + url.search, 301)
    if (env.SITE_PUBLIC === 'true' && !alwaysGated(request.url)) return env.ASSETS.fetch(request)
    return gate(request, env)
  },
}
