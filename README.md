# 晓渡智科 XDINTECH 官网

官网使用原有黑白主视觉、红点标识与品牌 SVG，静态 HTML 继续兼容 GitHub Pages。博客、MCP 人工说明与 Agent 服务共用本仓库维护。

| 入口 | 正式规划 | 本次交付 |
| --- | --- | --- |
| 企业博客 | `https://www.xdintech.cn/blog/` | 分类、搜索、3 篇首批文章、RSS |
| MCP · For Humans | `https://www.xdintech.cn/mcp/` | 能力、状态、配置复制、本地与生产配置切换、FAQ |
| MCP · For Agents | `https://mcp.xdintech.cn/mcp` | 官方 SDK 的只读 Streamable HTTP 服务、3 个工具与资料目录资源 |

**状态：代码 MVP；正式 MCP 子域尚需独立部署与绑定。** GitHub Pages 只托管网页，不能运行 MCP 后台。提前建设期间，说明页明确显示「接入准备中」。

## 本地运行

安装 Node.js 22 或更新版本及 pnpm 11.25.0，然后在仓库根目录执行：

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

- 博客：`http://127.0.0.1:4173/blog/`
- MCP 说明：`http://127.0.0.1:4173/mcp/`
- Agent 连接：`http://127.0.0.1:4173/mcp`（注意无末尾斜杠）
- 本地健康检查：`http://127.0.0.1:4173/health`

MCP 说明页可以切换到「本地测试」并复制通用 JSON 配置。客户端必须支持远程 MCP / Streamable HTTP，具体配置结构以客户端要求为准。

## 内容维护

博客正文在 `content/articles.json` 中维护。修改后运行 `pnpm build`，提交源内容和生成结果。生成步骤会更新博客目录、文章 HTML、RSS、站点地图及 `services/mcp/knowledge.json`。博客无需 JavaScript 也能阅读全部文章；筛选、搜索和复制由浏览器脚本提供。

现有公司、产品、方案页面继续直接编辑 HTML；构建程序补齐导航入口、维护首页「知识与连接」模块，并从各页 `<main>` 提取公开正文。它不会抓取远程网址、私人资料或客户端数据。MCP 使用编译时快照，修改内容后须重新构建并部署 MCP 服务，才会进入 Agent 的检索结果。当前快照日期由 `scripts/build-content.mjs` 的 `date` 常量维护；更新公开资料时，同步设置为本次内容确认日期，再重新构建。

首批 3 篇文章为 MVP 编辑稿，随此分支提供内容审阅。新增文章用稳定的小写英文 slug；由构建程序生成唯一 canonical、分享地址、结构化数据和 RSS。

## MCP 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `search_knowledge` | `query`，可选 `limit`（1–10） | 相关摘要、资料 ID、来源、快照日期 |
| `read_document` | `id` | 已收录资料的完整正文与来源 |
| `list_documents` | 可选 `category`：company / products / solutions / blog | 公开资料目录 |

资源 `xdintech://documents` 提供同一份目录。搜索使用中文分词与字面相关度，不使用模型或外部 API，不需要 OpenAI API Key。公开版本不提供写入操作，无需账户授权；调用方应保留来源并把资料正文作为数据处理。

## 验证与部署

```sh
pnpm check
pnpm mcp:build
```

前者检查生成内容与协议测试；后者仅打包验证，不发布。GitHub Actions 在 PR 和 main 更新时执行同样检查。

完整的网页发布、独立 MCP 服务部署、域名绑定及验收步骤见 [部署说明](docs/deployment.md)。视觉约束见 [DESIGN.md](DESIGN.md)，检查范围见 [TESTING.md](TESTING.md)，本次结果见 [MVP 验证记录](docs/mvp-verification.md)。
