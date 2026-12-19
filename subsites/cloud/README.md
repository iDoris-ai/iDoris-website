# iDoris Cloud

[中文预览](https://cloud.idoris.ai/?lang=zh) · [English preview](https://cloud.idoris.ai/) · [泰文预览](https://cloud.idoris.ai/?lang=th)

独立的 Cloudflare Workers 静态站点。仅发布 `site/`，无需修改主站或 Hosting 的路由。Doris 主图和三幅服务插画按官网角色设定生成。页面上的授权、备份、评测均为浏览器内模拟，刷新清空。导出仅包含示例数据。价格为试算，联系链接只打开本地邮件草稿。

在本目录运行 `pnpm install` 和 `pnpm dev`。另开终端运行 `pnpm test`，需要本机 Google Chrome。用 `node smoke.cjs https://cloud.idoris.ai/` 对线上版本做同样检查。可用 CAPTURE 环境变量指定一个已存在的截图目录。

发布前检查 `pnpm exec wrangler deploy --dry-run` 和四种宽度的三语交互。发布用 `pnpm run deploy`，项目名 `idoris-enterprise-cloud`。不要在主站根目录运行部署命令。保留安全头及 no-transform，避免平台自动注入第三方脚本。
