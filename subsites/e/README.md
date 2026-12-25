# e.idoris.ai · 电子员工目录

[中文](https://e.idoris.ai/?lang=zh) · [ไทย](https://e.idoris.ai/?lang=th) · [English](https://e.idoris.ai/) · [桌面截图](../../docs/e-staff/desktop-zh.png) · [手机截图](../../docs/e-staff/mobile-th.png)

独立 Cloudflare Worker `idoris-estaff`，仅发布 `public/` 目录，不改变原官网 Pages 项目。仓库根目录执行以下命令。

```sh
(cd subsites/e && pnpm exec wrangler pages dev public --compatibility-date 2026-07-01 --port 8795)   # 本地看页面，不经过登录闸门
node --test subsites/_gate/gate.test.mjs
pnpm exec wrangler deploy --config subsites/e/wrangler.jsonc --dry-run
pnpm exec wrangler deploy --config subsites/e/wrangler.jsonc
```

默认展示 12 个岗位。GTM 六人、客服三人、内容三人。按职级筛选可见 Bot 实习生 4 位、Pilothouse 专员 5 位、Agent24 部门经理 3 位。职级代表任务自主度，岗位和职级分别维护。所有人入职都需要企业知识库，公开目录只说明接入要求，按岗位列出专属资料。[people.js](public/people.js) 为角色、产品层次、参考口径和费率来源。组合选择只存在当前页面内存，切换语言保留，刷新会清空。复制后由访客自行发 LINE，邮件仅生成发给官网联系人的草稿。页面无交易、无服务器留资。站点不调用 Wow-GTM 或任何真实客户记录。

### 登录闸门

整站（含 css、js、图片、字体）必须先用 iDoris Passport 登录，且只有已验证的 @idoris.ai 邮箱能进。入口是 [worker.js](worker.js)，逻辑在两个子站共用的 [gate.js](../_gate/gate.js)。会话 12 小时，退出用同源的 `POST /auth/logout`，只清本站会话，不退出 Passport。

首次发布按这个顺序，缺任何一步都没人能打开页面，但不会泄露内容。

1. 前置条件：Passport 已登记并部署客户端 `idoris-subsites-web`（公有客户端，scope 为 `openid email`），回调含 `https://e.idoris.ai/auth/callback`。
2. 发布本站。这时还没有密钥，整站返回 500。先发布是因为线上原来是纯静态 Worker，没有脚本时 Cloudflare 可能不接受 secret。
3. 设置会话签名密钥，至少 32 个字符，不写进仓库，设置后立即生效。以后更换密钥会让所有人重新登录。

```sh
openssl rand -base64 32 | pnpm exec wrangler secret put GATE_SESSION_SECRET --config subsites/e/wrangler.jsonc
```

### 报价假设

2026-12-12 首轮验证价，单位 THB。单角色按范围定价，每领域指定核心三人每月 7,900，单买合计 9,380，少 1,480，约 15.8%。Pilot 价格是试点建议，不代表已验证支付意愿。组合与单角色共用同一范围，各领域独立计算组合。GTM 核心为 Ice、Niran、Mali。加入 Mint、Beam、Pim 后共 7,900 + 990 + 2 × 2,490 = 13,870。

| 层 | 月费 | 预算假设及交付界限 |
|---|---:|---|
| Bot | 990 | 指定模型和工具支持一种任务，每月 300 次，全天可接收。最适合重复、低风险动作 |
| Pilothouse | 2,490 | 一个工作区内的技能、模板与来源包，月更一次。由客户操作者运行，托管及外部账号另算 |
| Agent24 | 5,900 | 一个受管流程、每日检查、每月四次复盘。设计覆盖权限、预算、模型、技能、资源与知识库。RSI 需先回测再批准，尚未实现 |

按目标贡献率 60% 和人工每小时 300 THB 举例，若模型、资源、工具月预算分别暂定 100、250、600，三个单项最多约有 59、149、352 分钟服务人工。核心三人若合计用 950，最多约 442 分钟。公式为（月费 × 40% − 非人工变动成本）÷ 300 × 60。每次签约前核清渠道、模型和工具限额、接入成本与服务时间。先验证人力，不承诺全天人工值守。

### 薪资核对

[泰国毕业生材料第 38 页](https://ppd.offpre.rmutp.ac.th/wp-content/uploads/2026/07/%E0%B9%80%E0%B8%A5%E0%B9%88%E0%B8%A1%E0%B8%A3%E0%B8%B2%E0%B8%A2%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%88%E0%B8%B3%E0%B8%9B%E0%B8%B5-2568.pdf#page=38)转述较早的毕业生调查，Ice 用 15,000–18,000。其余按 [Manpower Thailand Salary Guide 2026](https://www.manpowerthailand.com/-/media/project/superlight/manpower/sl-manpower-thailand/salary-guide/2026/mpg-th-salaryguide-2026.pdf#page=32) 快消与零售业第 32、33、41、42、44 页。该表入门档要求 2–5 年经验，Bot 的实习生职级也展示相近真人岗位的经验要求，不能作为实习津贴使用。区间代表相近人类职位的完整职责，不可等同节省金额或按性别定价。

### 素材

团队头像采用内置 imagegen 生成[单张图集](public/assets/team.webp)，已转为 WebP。以下为生成提示。字体使用 Geist 与 Instrument Serif Italic，授权文件随字体保留。

> Create ONE square sprite atlas for a professional design-led employee directory website. A precisely aligned 3 by 3 contact sheet of NINE original charming sculpted 3D miniature designer toy portraits of adult Thai office workers, warm matte clay with minute texture, crafted sculpted details, tiny oval glossy dark eyes, warm blush on cheeks, friendly expressive smiles, slightly oversized round heads, beautifully art-directed soft diffuse studio lighting, subtle shading and very crisp silhouettes. Playful, tasteful, varied, charismatic. EXACT equal width and height square cells with NO GAPS OR LINES. Each portrait centered in their own cell, straight on or slight three quarters, show head neck and upper torso ending at bottom edge of each cell, top of hair well within the square with about 9 percent free space. Solid colored seamless backdrop in each cell. FIRST ROW from left: 1 cheerful young adult Thai woman with straight dark brown bob and bangs, tangerine hair clip, cream and orange striped knit sweater, pale apricot background. 2 A focused young adult Thai man with wavy black hair and round thin glasses, teal overshirt white tee, powder blue background. 3 Confident Thai woman in her thirties with dark brown high bun and lavender blazer, gold hoop earrings on lilac background. SECOND ROW: 4 cheerful adult Thai man in orange beanie, navy sweatshirt and small headset, pastel pistachio background. 5 Thai woman with copper shoulder-length wavy hair, dark blue blouse, peach background. 6 middle aged Thai man in dark round glasses with salt and pepper hair and trimmed beard in sage blazer on light blue background. THIRD ROW: 7 adult woman with dark braid, round yellow glasses, blue cardigan on light buttery yellow background. 8 adult Thai man with short black curls and a yellow crewneck on pale lavender. 9 woman with neat black swept side-parted bob in coral blazer, cream top, mint backdrop. No other objects, no text or letters, no typography, no watermarks. Entire image is just the portraits in their own color blocks.

新增的 [Mint、Beam、Pim 头像图集](public/assets/gtm.webp) 同样用内置 imagegen 生成，提示如下。

> Create a new single WIDE 3:1 portrait sprite sheet matching the art direction of the supplied employee portrait atlas. Exactly ONE HORIZONTAL ROW of THREE equal SQUARE tiles flush edge to edge, zero gaps, borders, words or lines. Use the reference only for lighting, friendly eyes, soft detailed clay designer toy texture and head-to-body ratio. Three entirely new adult Thai coworkers. Tile left on uniform pastel pink: smiling young adult woman graphic designer with dark twin space buns, tiny bright green glasses and bright magenta checkered cardigan, face angled slightly left. Tile middle on uniform pale sunny yellow: warm young adult male event planner with swept sandy brown hair and a blue denim jacket over cream, relaxed grin. Tile right on uniform mint background: analytical young adult woman with long sleek black hair and side swept bangs, tortoiseshell spectacles, and warm amber turtleneck, confident friendly smile. Show heads entirely with 7% top margin, necks and shoulders, all at identical scale centered inside their own tiles. No props or lettering. Single row spanning the entire image.

### 小店自取 Bot 样稿

从首页或 Bot 职级卡进入 [小店自取](public/bot/food/index.html)。本机启动同一站点后访问 [泰文](http://127.0.0.1:8795/bot/food/?lang=th)、[中文](http://127.0.0.1:8795/bot/food/?lang=zh) 或 [英文](http://127.0.0.1:8795/bot/food/?lang=en)。试点价格适用于标准自助模板，和定制岗位分开。静态样稿只在当前页面内存中切换角色，刷新清空。未连接真实商店、支付、模型、LINE 通知或任何客户数据。

验证时先核价、改份数和时间，分别走完接单、未到账暂缓交餐、到账取餐、再次预订和两道菜均售罄。切换语言保留订单，重置后恢复样例。
