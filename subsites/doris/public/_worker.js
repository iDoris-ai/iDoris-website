import { createGate } from '../../_gate/gate.js'

const gate = createGate()

/**
 * /internal/ 下是内部设计页：整站公开之后也始终要登录。
 * 路径先解码、转小写、合并连续斜杠再判断，免得用 %69nternal、/Internal、//internal 绕过；
 * 解码失败的路径一律按内部处理。/auth/ 是登录流程本身，也交给闸门。
 */
export function alwaysGated(url) {
  let path
  try {
    path = decodeURIComponent(new URL(url).pathname)
  } catch {
    return true
  }
  path = path.toLowerCase().replace(/[\\/]+/g, '/')
  return path === '/internal' || path.startsWith('/internal/') || path.startsWith('/auth/')
}

export default {
  fetch(request, env) {
    if (env.SITE_PUBLIC === 'true' && !alwaysGated(request.url)) return env.ASSETS.fetch(request)
    return gate(request, env)
  },
}
