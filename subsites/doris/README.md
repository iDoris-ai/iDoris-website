# agent24.idoris.ai · Agent24 介绍页

域名 2026-12-30 从 doris.idoris.ai 改为 agent24.idoris.ai；旧域名已删除，不再解析。目录名和 Pages 项目名（`idoris-doris`）没有改。

对外介绍页：使命、Agent24 的产品定位、数据保护、硬件、怎么合作、今天有什么没有什么、开源仓库。对外产品名只用 Agent24，里面的大脑叫 iDoris；Doris 是吉祥物，不是产品名。英文和中文两种语言。页面内容按「可以随时公开」写，发布前先登录才能看。

Cloudflare Pages 项目 `idoris-doris`，只发布 `public/`。入口是 [public/_worker.js](public/_worker.js)，登录逻辑在子站共用的 [gate.js](../_gate/gate.js)：先用 iDoris Passport 登录，且只有已验证的 @idoris.ai 邮箱能进。

```sh
node --test subsites/doris/worker.test.mjs
(cd subsites/doris && ../../node_modules/.bin/wrangler pages dev --port 8798)   # 本地运行，带登录闸门
(cd subsites/doris && ../../node_modules/.bin/wrangler pages deploy)            # 发布
```

前置条件：Passport 客户端 `idoris-subsites-web` 的回调含 `https://agent24.idoris.ai/auth/callback`；Pages 项目设有 secret `GATE_SESSION_SECRET`（至少 32 个字符，`wrangler pages secret put GATE_SESSION_SECRET --project-name idoris-doris`）。缺密钥时整站返回 500，不放行。

## 对外发布

把 [wrangler.jsonc](wrangler.jsonc) 里的 `SITE_PUBLIC` 改成 `"true"`，再发布一次，页面就公开可访问。同时去掉 `public/index.html` 的 `noindex` 和 `public/robots.txt` 的 `Disallow`，并把页面顶部「开发中，尚未发布」的提示改成当时的实际状态。什么时候可以公开，以内部规划里的发布条件为准。

## 写页面时守的规矩

- 标「已发布」的能力必须能在 Agent24 或 iDoris 的 Release 说明里找到。组织端没有实现之前，只能标「设计中」。
- 价格只写作者明确同意公开的试行价，并标明还没有开始销售。不写时间表、客户效果，也不写「数据绝不外流」这类还没有功能支撑的话。
- 「开源」只说 Agent24 和 iDoris 两个公开仓库。

## 内部页

`public/internal/` 下是只给内部看的设计页，例如 `internal/data-protection/`（数据保护：隐私分级与脱敏；设计文档正文在 iDoris 仓库，见 [docs/design/data-protection.md](../../docs/design/data-protection.md) 里的指引）。`SITE_PUBLIC` 改成 `"true"` 之后，这个目录仍然要用 @idoris.ai 邮箱登录才能看（见 `public/_worker.js` 的 `alwaysGated`）。这个仓库是公开的，所以这些页面的源文件本身任何人都能在 GitHub 上读到；登录只限制网站上的访问。不能公开的内容不要放进来。
