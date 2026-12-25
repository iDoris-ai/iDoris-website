# iDoris.ai

iDoris 帮助人们更好地使用 AI。从 EDUAI 开始，未来希望帮助更多的个人和组织。

当前的主要产品是 [EDUAI](https://edu.idoris.ai)：面向泰国及东南亚国际学校的四阶段 AI 学习课程（Touching、Learning、Practicing、Building），由学校自己的老师授课。EDUAI 产品本身不开源。

本仓库是 [idoris.ai](https://idoris.ai) 官网。

长期研究以开源方式进行，仍在进行中：

- 方法：整理如何把 AI 用进真实工作，开源，进行中。
- 模型调优：把模型调得更贴合具体的人和组织，开源，进行中。
- 智能体：用智能体改善人的工作与协作，开源，进行中。

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](./LICENSE)

---

## 三条日常

| | 是什么 | 在哪 |
|---|---|---|
| 🍜 **清迈 Meetup** | 线下 AI builder 定期沟通，每周一次 | [Chiang Mai Weekly AI Study Group](https://app.sola.day/event/detail/19717) · Zuzalu Library Event Space, Building F, 4Seas Nimman |
| ✍️ **Blog / 公众号** | 🍄 Mycelium Protocol Blog —— AI · Web3 · 数字公共物品。写清楚我们在想什么、踩了什么坑 | [blog.mushroom.cv](https://blog.mushroom.cv) |
| 🎬 **视频号** | 手把手上手 AI。真实的实践，聚焦真问题——不是教程流水线 | 筹建中 |

线下那场每周六 18:00（GMT+7）在清迈，也开线上。

---

## 核心信念

**未来引领当下。**

如果 AI 把生产力的成本压到接近电费，每个人都要回答一个问题：当我的岗位被 AI 取代，我还能干什么？

我们认为只有三种角色留下核心价值，而且它们可以叠加：

- 🗣 **表达者** — AI 不会说「这家饭馆味道不错」，因为它不是人
- 💡 **创新者** — 全地图都是黑雾时，有人趟出一条路
- 🔧 **建设者** — 你解决的那个「小问题」，是别人每天承受的痛苦

---

## 本仓库：iDoris.ai 官网

```bash
pnpm install     # 安装 wrangler
pnpm dev         # 本地预览 http://localhost:8788
pnpm deploy      # 发布到 Cloudflare Pages
```

```
site/
├── index.html              首页
├── _headers                缓存与安全头
└── assets/
    ├── style.css
    ├── i18n.js             中英切换（EN 内联默认，中文在 data-zh）
    └── illustrations/      Doris 手绘插图
```

---

## 参与方式

- 感兴趣的朋友都可以加入
- 提 PR 分享笔记、实验，或补全某个工具
- 在 Issues 里**说出你的痛点**——它可能就是下一个建设者要解决的问题
- 来清迈的 meetup，或者线上蹲一场

---

[iDoris.ai](https://github.com/iDoris-ai) · [Self-FDE-WorkBench](https://github.com/iDoris-ai/Self-FDE-WorkBench) · [Apache 2.0](./LICENSE)
