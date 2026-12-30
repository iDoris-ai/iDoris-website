// doris.idoris.ai 的入口。发布前整站走 ../../_gate/gate.js 的登录闸门（只放行已验证的 @idoris.ai 邮箱）。
// 对外发布时把 wrangler.jsonc 里的 SITE_PUBLIC 改成 "true" 再发布一次，闸门就不再拦，页面公开可访问。
import { createGate } from '../../_gate/gate.js'

const gate = createGate()

export default {
  fetch(request, env) {
    if (env.SITE_PUBLIC === 'true') return env.ASSETS.fetch(request)
    return gate(request, env)
  },
}
