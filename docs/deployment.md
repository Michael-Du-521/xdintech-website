# 博客与 MCP 部署

## 两个网页

`blog/`、`mcp/` 及其静态资源可以沿用现有 GitHub Pages 发布方式。合并后，由仓库原有 Pages 配置决定网页何时发布；新增检查工作流不改变 Pages 发布源。`CNAME` 保持为 `www.xdintech.cn`。

发布前审核首批文章与页面文案。以 HTTPS 检查 `/blog/`、3 个文章地址、`/blog/feed.xml`、`/mcp/`，并验证首页与原有产品、行业导航。`robots.txt` 与 `sitemap.xml` 仅列出公开的规范网页。

## Agent 服务

GitHub Pages 无法运行 MCP 服务。`services/mcp/worker.mjs` 可独立部署到 Cloudflare Workers；网页和邮件的 DNS 无须迁移到该 Worker。

仓库提供可执行的 Wrangler 配置，默认关闭 workers.dev 和预览 URL，正式主机固定为 `mcp.xdintech.cn`。配置要求部署账号有权管理该主机所在的 Cloudflare DNS zone；本次未验证公司是否已有该账号或 zone，未执行部署或 DNS 修改。若 DNS 由其他服务商管理，应先选择合适的接入方式，不能仅添加 CNAME 就假定可用。

在具备对应权限的环境里：

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm check
pnpm mcp:build
# 确认账号、域名和计费设置后，再执行正式发布：
pnpm exec wrangler login
pnpm mcp:deploy
```

`mcp:deploy` 会按 `services/mcp/wrangler.jsonc` 的自定义域路由部署服务并请求绑定主机。使用受限部署凭据时，通过运行环境提供，不要写入仓库。

### 地址与行为

| 地址 | 预期行为 |
| --- | --- |
| `https://mcp.xdintech.cn/mcp` | MCP 客户端以 POST 连接。无末尾斜杠，不依赖重定向。 |
| 同地址的浏览器 GET | `405` 与人工说明链接；不会返回伪装成 MCP 的 HTML。 |
| `https://mcp.xdintech.cn/health` | `200`、公开只读模式、版本和资料快照日期。 |
| 其他路径 | `404`。 |

工具使用官方 SDK 的无状态 Streamable HTTP JSON 响应。支持的协议版本由固定版本 SDK 处理，验收时以实际客户端协商结果为准。无服务器发起的推送或长连接 GET 流。

### 访问与数据范围

该 MVP 无需身份授权，只开放构建时收录的官网公开内容。输入受 schema、长度与结果数量约束；不会执行调用方提供的 URL、文件路径或代码。请求体上限 32 KiB。每个请求创建独立协议实例，避免跨客户端状态混用。

无 Origin 的原生客户端可以连接；带 Origin 的浏览器请求必须匹配 `MCP_ALLOWED_ORIGINS`，默认仅允许企业官网和 MCP 主机。接入其他浏览器客户端时，在确认其真实来源后明确加入列表，避免使用通配允许。Host 与请求 URL 同时校验。建议结合实际公开流量配置平台限流与用量预算。

`LOCAL_DEV=true` 仅由本地预览程序传入，允许回环地址；不要加入生产变量。本地服务只监听 `127.0.0.1`。

## 生产验收

1. 确认子域证书与健康检查成功；生产入口与网页入口无循环跳转。
2. 用目标 MCP 客户端连接准确的 `/mcp` 地址，发现 3 个只读工具。
3. 搜索「广厦」并读取返回 ID，检查产品 URL 与正文；检查博客目录。
4. 验证不存在的 ID、错误输入及不允许的 Origin 能被拒绝。
5. 通过验收后，更新 `scripts/build-content.mjs` 中人工说明页的「接入准备中」「生产地址（待启用）」及相关准备文案，同时更新 `assets/insights.js` 中切换至生产配置时的说明。首批 MCP 文章的准备说明在 `content/articles.json` 中维护，也应改成实际状态。重新构建网页和 MCP 快照，并运行检查。
6. 记录生产发布时间、版本和内容快照。每次内容更新时，将 `scripts/build-content.mjs` 的 `date` 常量同步为本次内容确认日期，重建并重新部署 MCP 服务。

## 回滚

网页可在新提交中恢复到此前的页面内容，沿用原 Pages 发布流程。MCP 可在平台恢复到已知可用的 Worker 版本；资料应与对应快照一起恢复。域名绑定异常时先停止新接入，不影响企业官网与企业邮箱现有记录。
