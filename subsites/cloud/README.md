# iDoris Cloud

[中文预览](https://cloud.idoris.ai/?lang=zh) · [English preview](https://cloud.idoris.ai/) · [泰文预览](https://cloud.idoris.ai/?lang=th)

独立的 Cloudflare Workers 静态站点。仅发布 `site/`，无需修改主站或 Hosting 的路由。Doris 主图和三幅服务插画按官网角色设定生成。页面上的授权、备份、评测均为浏览器内模拟，刷新清空。导出仅包含示例数据。价格为试算，联系链接只打开本地邮件草稿。

登录闸门：整站必须先用 iDoris Passport 登录，且只有已验证的 @idoris.ai 邮箱能进。入口是 [worker.js](worker.js)，逻辑和测试在 [`../_gate/`](../_gate/gate.js)，说明和首次发布顺序见 [e 子站 README](../e/README.md#登录闸门)。Passport 客户端 `idoris-subsites-web` 须已登记回调 `https://cloud.idoris.ai/auth/callback`。发布后在本目录运行 `openssl rand -base64 32 | pnpm exec wrangler secret put GATE_SESSION_SECRET`。

在本目录运行 `pnpm install` 和 `pnpm exec wrangler pages dev site --compatibility-date 2026-07-01 --port 18369`，这样看页面不经过登录闸门（`pnpm dev` 会经过）。另开终端运行 `pnpm test`，需要本机 Google Chrome。线上版本要登录才能看，smoke 不能再直接对 `https://cloud.idoris.ai/` 运行。可用 CAPTURE 环境变量指定一个已存在的截图目录。

发布前检查 `pnpm exec wrangler deploy --dry-run` 和四种宽度的三语交互。发布用 `pnpm run deploy`，项目名 `idoris-enterprise-cloud`。不要在主站根目录运行部署命令。保留安全头及 no-transform，避免平台自动注入第三方脚本。
