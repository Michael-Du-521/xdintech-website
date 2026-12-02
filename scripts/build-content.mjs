import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const checking = process.argv.includes('--check');
const articles = JSON.parse(await readFile(path.join(root, 'content/articles.json'), 'utf8'));
const base = 'https://www.xdintech.cn';
const date = '2026-12-03';
const output = new Map();
const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const href = (route, current) => {
  const [pathname, hash] = route.split('#');
  const file = `${pathname}index.html`.replace(/^\//, '');
  return path.posix.relative(current.replace(/^\//, ''), file) + (hash ? `#${hash}` : '');
};
const asset = (name, current) => path.posix.relative(current.replace(/^\//, ''), `assets/${name}`);
function routeLink(label, route, current, attributes = '') {
  return `<a href="${href(route, current)}" data-route="${route}"${attributes ? ` ${attributes}` : ''}>${label}</a>`;
}
function header(current) {
  const selected = current.startsWith('/blog/') ? '/blog/' : current === '/mcp/' ? '/mcp/' : '';
  const items = [['公司业务', '/'], ['行业解决方案FDE', '/solutions/'], ['关于我们', '/#about'], ['博客', '/blog/'], ['MCP', '/mcp/']];
  return `<header class="site-header" id="top">
    <div class="site-bar wrap">
      <a class="site-brand" href="${href('/', current)}" data-route="/" aria-label="晓渡智科首页"><img src="${asset('brand-black.svg', current)}" width="1637" height="388" alt="晓渡智科 XDINTECH"></a>
      <nav class="site-nav" aria-label="主导航">
        ${items.map(([label, route]) => routeLink(label, route, current, route === selected ? 'aria-current="page"' : '')).join('\n        ')}
      </nav>
      ${routeLink('联系合作', '/#contact', current, 'class="site-cta"')}
    </div>
  </header>`;
}
function footer(current) {
  return `<footer class="site-footer"><div class="wrap">
    <div class="site-footer-grid">
      <a class="footer-brand" href="${href('/', current)}" data-route="/"><img src="${asset('brand-black.svg', current)}" width="1637" height="388" alt="晓渡智科 XDINTECH"></a>
      <nav class="footer-links" aria-label="页脚导航">
        ${[['行业解决方案FDE', '/solutions/'], ['产品总览', '/products/'], ['博客', '/blog/'], ['MCP', '/mcp/'], ['创始人个人站', '/about/dumingrui/']].map(([label, route]) => routeLink(label, route, current)).join('\n        ')}
      </nav>
    </div>
    <p>苏州工业园区晓渡智能科技有限责任公司</p>
  </div></footer>`;
}
function shell({ title, description, route, content, type = 'website', extra = '' }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} · 晓渡智科 XDINTECH</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${base}${route}">
  <meta property="og:title" content="${esc(title)} · 晓渡智科 XDINTECH">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:type" content="${type}">
  <meta property="og:url" content="${base}${route}">
  <meta property="og:locale" content="zh_CN">
  <link rel="icon" href="${asset('brand-mark-black.svg', route)}" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="晓渡智科博客" href="${href('/blog/', route).replace('index.html', 'feed.xml')}">
  <link rel="stylesheet" href="${asset('site.css', route)}">
  <link rel="stylesheet" href="${asset('insights.css', route)}">
  <script defer src="${asset('site.js', route)}"></script>
  <script defer src="${asset('insights.js', route)}"></script>
${extra ? `  ${extra}\n` : ''}</head>
<body>
  <a class="site-skip" href="#main">跳到正文</a>
  ${header(route)}
  ${content}
  ${footer(route)}
</body>
</html>
`;
}
const meta = article => `<div class="insight-meta"><span class="category">${esc(article.category)}</span><time datetime="${article.date}">${article.date.replaceAll('-', '.')}</time></div>`;
const blogRoute = '/blog/';
const categories = ['全部', ...new Set(articles.map(a => a.category))];
const featured = articles[0];
output.set('blog/index.html', shell({
  title: '博客', description: '晓渡智科的 FDE 实践、行业观察与技术笔记。从真实业务问题出发，记录 AI 教育、行业方案和现场交付中的思考。', route: blogRoute,
  content: `<main id="main">
    <section class="wrap insight-hero" aria-labelledby="blog-title">
      <div class="insight-hero-top"><div><p class="eyebrow insight-kicker">XDINTECH · 博客</p><h1 id="blog-title">把实践，写下来。</h1><p class="lead">从真实问题出发，记录 AI 教育、行业方案与现场交付中的观察、方法和思考。</p></div>
      <a class="text-action" href="feed.xml">订阅 RSS</a></div>
    </section>
    <section class="wrap" aria-labelledby="featured-title"><div class="featured-story">
      <div class="featured-copy">${meta(featured)}<h2 id="featured-title">${esc(featured.title)}</h2><p>${esc(featured.summary)}</p>${routeLink('阅读全文', `/blog/${featured.slug}/`, blogRoute, 'class="text-action"')}</div>
      <div class="featured-art" aria-hidden="true"><img src="../assets/brand-mark-white.svg" alt=""><span>FROM LEARNING TO THE FIELD</span></div>
    </div></section>
    <section class="wrap blog-library" aria-labelledby="library-title" data-blog-library>
      <h2 id="library-title">所有文章</h2>
      <noscript><p>以下为全部文章。启用 JavaScript 后可使用分类与搜索。</p></noscript>
      <div class="blog-controls" data-blog-controls hidden><div class="filter-list" role="group" aria-label="按文章分类筛选">${categories.map((c, i) => `<button type="button" data-category="${esc(c)}" aria-pressed="${i === 0}">${esc(c)}</button>`).join('')}</div><label class="blog-search">搜索文章<input type="search" placeholder="输入标题、主题或关键词" autocomplete="off"></label></div>
      <p class="blog-count" data-result-count role="status" aria-live="polite">共 ${articles.length} 篇文章</p>
      <div class="story-list">${articles.map(a => `<article class="story" data-story data-story-category="${esc(a.category)}" data-search="${esc([a.title, a.summary, a.category, ...a.tags].join(' '))}">${meta(a)}<div><h3>${routeLink(esc(a.title), `/blog/${a.slug}/`, blogRoute)}</h3><p>${esc(a.summary)}</p></div>${routeLink('阅读文章', `/blog/${a.slug}/`, blogRoute, `class="text-action" aria-label="阅读：${esc(a.title)}"`)}</article>`).join('\n')}
      </div><p class="empty-state" data-empty hidden>没有找到匹配的文章。试试其他关键词，或切换到「全部」。</p>
    </section>
    <aside class="wrap insight-banner"><div><p class="eyebrow">FOR AGENTS</p><h2>也让 AI 助手读到这些思考。</h2><p>通过 MCP 检索官网和博客的公开资料，查看带来源的摘要与正文。</p></div>${routeLink('了解 MCP 接入', '/mcp/', blogRoute, 'class="button button-dark"')}</aside>
  </main>`
}));

for (const article of articles) {
  const route = `/blog/${article.slug}/`;
  const structured = { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: article.title, description: article.summary, datePublished: article.date, author: { '@type': 'Organization', name: '晓渡智科 XDINTECH', url: base }, publisher: { '@type': 'Organization', name: '晓渡智科 XDINTECH', logo: { '@type': 'ImageObject', url: `${base}/assets/brand-black.svg` } }, mainEntityOfPage: `${base}${route}` };
  output.set(`blog/${article.slug}/index.html`, shell({ title: article.title, description: article.summary, route, type: 'article', extra: `<script type="application/ld+json">${JSON.stringify(structured).replaceAll('<', '\\u003c')}</script>`, content: `<main id="main" class="wrap article-shell">
    ${routeLink('返回博客', '/blog/', route, 'class="text-action article-back"')}
    <article><header class="article-header">${meta(article)}<h1>${esc(article.title)}</h1><p class="lead">${esc(article.summary)}</p><p class="article-author">晓渡智科编辑部 · ${article.tags.map(esc).join(' / ')}</p></header>
    <div class="article-body">${article.sections.map((section, i) => `<section aria-labelledby="section-${i}"><h2 id="section-${i}">${esc(section.heading)}</h2>${(section.paragraphs ?? []).map(p => `<p>${esc(p)}</p>`).join('')}${section.list ? `<ul>${section.list.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}</section>`).join('\n')}</div></article>
    <nav class="article-related" aria-label="延伸阅读">${article.related.map(link => routeLink(esc(link.label), link.path, route, 'class="text-action"')).join('')}${routeLink('查看全部文章', '/blog/', route, 'class="text-action"')}</nav>
  </main>` }));
}

const remoteConfig = JSON.stringify({ mcpServers: { xdintech: { url: 'https://mcp.xdintech.cn/mcp' } } }, null, 2);
output.set('mcp/index.html', shell({ title: 'MCP · 让 AI 助手连接晓渡智科', description: '通过 MCP 查询晓渡智科官网、产品与博客的公开资料。了解只读工具、接入配置、本地测试方式和生产服务准备状态。', route: '/mcp/', content: `<main id="main">
  <section class="wrap insight-hero mcp-hero" aria-labelledby="mcp-title">
    <div><p class="eyebrow insight-kicker">XDINTECH · MCP</p><h1 id="mcp-title">让 AI 助手，<br>读懂晓渡智科。</h1><p class="lead">把官网、产品与博客的公开资料，连接到你熟悉的 AI 助手。找到信息，也找到来源。</p><div class="action-row"><a class="button button-dark" href="#connect">查看接入方式</a>${routeLink('浏览企业博客', '/blog/', '/mcp/', 'class="button"')}</div></div>
    <aside class="connection-panel" aria-labelledby="endpoint-title"><div class="connection-title"><span class="eyebrow">FOR AGENTS / STREAMABLE HTTP</span><img src="../assets/brand-mark-white.svg" alt="" aria-hidden="true"></div><h2 id="endpoint-title">一个公开知识入口。</h2><p>正式接入地址</p><code id="mcp-endpoint">https://mcp.xdintech.cn/mcp</code><button class="copy-button" type="button" data-copy="mcp-endpoint" aria-describedby="endpoint-feedback">复制地址</button><span class="copy-feedback" id="endpoint-feedback" role="status" aria-live="polite"></span><p class="endpoint-state"><strong>MVP · 接入准备中</strong><br>生产服务需完成部署与域名绑定。当前可下载仓库，在本地连接测试。</p></aside>
  </section>
  <section class="wrap mcp-section" aria-labelledby="capabilities-title"><p class="eyebrow">公开资料 · 只读访问 · 保留来源</p><h2 id="capabilities-title">为一个好问题，找到依据。</h2><div class="capability-grid">
    <article class="capability"><span class="tool-name">search_knowledge</span><h3>搜索公开资料</h3><p>查找业务方向、产品介绍与博客内容，返回相关摘要、资料 ID 和来源链接。</p></article>
    <article class="capability"><span class="tool-name">read_document</span><h3>阅读全文</h3><p>根据资料 ID 获取正文与来源，进一步理解上下文和产品的适用范围。</p></article>
    <article class="capability"><span class="tool-name">list_documents</span><h3>浏览资料目录</h3><p>按官网、产品、行业方案和博客分类，了解当前可以查阅的公开内容。</p></article>
  </div></section>
  <section class="wrap mcp-section" id="connect" aria-labelledby="connect-title"><p class="eyebrow">FOR HUMANS</p><h2 id="connect-title">在熟悉的客户端里连接。</h2><p>使用支持远程 MCP 与 Streamable HTTP 的客户端。公开资料只读版本无需账户授权。</p>
  <div class="connect-layout"><ol class="connect-steps"><li><strong>添加一个远程 MCP 服务</strong><p>在客户端的工具或 MCP 设置中，新增 URL 类型的服务，命名为 XDINTECH。</p></li><li><strong>填入服务地址</strong><p>正式域名就绪后使用生产地址；提前体验可选择本地测试配置。</p></li><li><strong>从一个具体问题开始</strong><p>例如：「晓渡智科有哪些康养产品？请附上官网来源。」</p></li></ol>
  <div><div class="code-card"><div class="code-toolbar"><label>连接配置 <select data-mcp-environment aria-label="选择连接环境"><option value="production">生产地址（待启用）</option><option value="local">本地测试</option></select></label><button class="copy-button" type="button" data-copy="mcp-config" aria-describedby="config-feedback">复制配置</button></div><pre><code id="mcp-config" data-mcp-config>${esc(remoteConfig)}</code></pre><p class="config-note" data-config-note>正式地址规划；域名绑定和生产验收完成后可用。配置格式以客户端要求为准。</p></div><span class="copy-feedback" id="config-feedback" role="status" aria-live="polite"></span></div></div>
  </section>
  <section class="wrap mcp-section mcp-faq" aria-labelledby="faq-title"><div><p class="eyebrow">使用之前</p><h2 id="faq-title">你可能关心的问题。</h2></div><div>
    <details open><summary>这里能查询哪些资料？</summary><p>官网的公司业务、公开产品与行业方案，以及企业博客。返回结果带有来源和资料快照日期，内容随仓库重新生成并部署后更新。</p></details>
    <details><summary>会读取我的客户资料吗？</summary><p>这个 MVP 只读取官网公开资料快照，没有客户账户、私人档案或业务数据的连接，也没有修改数据的工具。</p></details>
    <details><summary>为什么浏览器打开接口没有网页？</summary><p>MCP 地址由客户端通过协议调用。人工阅读请使用本页，或前往<a href="../blog/index.html" data-route="/blog/">企业博客</a>。服务部署后，接口对浏览器 GET 请求返回方法说明。</p></details>
    <details><summary>如何提前测试或参与集成？</summary><p>仓库提供本地运行、协议测试和独立服务部署说明。可查看 <a href="https://github.com/Michael-Du-521/xdintech-website" target="_blank" rel="noopener">GitHub 仓库</a>，或通过 <a href="mailto:dumingrui@xdintech.cn">dumingrui@xdintech.cn</a> 沟通具体场景。</p></details>
  </div></section>
  <aside class="wrap insight-banner"><div><h2>把公开知识，带进你的工作流。</h2><p>从一个具体的问题开始，探索企业资料与 AI 助手的连接方式。</p></div>${routeLink('联系合作', '/#contact', '/mcp/', 'class="button button-dark"')}</aside>
</main>` }));

// Add the new destinations to existing navigation without rebuilding existing page bodies.
const existingFiles = [];
async function walk(directory) {
  for (const entry of await readdir(path.join(root, directory), { withFileTypes: true })) {
    if (entry.name.startsWith('.') || ['node_modules', 'services', 'dist', 'artifacts'].includes(entry.name)) continue;
    const relative = path.posix.join(directory, entry.name);
    if (entry.isDirectory()) await walk(relative);
    else if (entry.name.endsWith('.html')) existingFiles.push(relative);
  }
}
await walk('');
for (const file of existingFiles) {
  if (output.has(file)) continue;
  let html = await readFile(path.join(root, file), 'utf8');
  const current = `/${path.posix.dirname(file) === '.' ? '' : `${path.posix.dirname(file)}/`}`;
  html = html.replace(/(<nav class="site-nav"[^>]*>)([\s\S]*?)(<\/nav>)/, (all, start, body, end) => body.includes('data-route="/blog/"') ? all : `${start}${body}        ${routeLink('博客', '/blog/', current)}\n        ${routeLink('MCP', '/mcp/', current)}\n      ${end}`);
  html = html.replace(/(<nav class="footer-links"[^>]*>)([\s\S]*?)(<\/nav>)/, (all, start, body, end) => body.includes('data-route="/blog/"') ? all : `${start}${body}          ${routeLink('博客', '/blog/', current)}\n          ${routeLink('MCP', '/mcp/', current)}\n        ${end}`);
  if (file === 'index.html') {
    if (!html.includes('assets/insights.css')) html = html.replace('<script defer src="assets/site.js">', '<link rel="stylesheet" href="assets/insights.css">\n  <script defer src="assets/site.js">');
    const section = `<!-- KNOWLEDGE START -->\n    <section class="wrap site-section" aria-labelledby="knowledge-title"><div class="section-label"><div><p class="eyebrow">知识与连接</p><h2 id="knowledge-title">把经验分享出去。</h2></div><p>读我们的实践记录，或让 AI 助手查阅公开资料。</p></div><div class="home-knowledge"><a href="blog/index.html" data-route="/blog/"><p class="eyebrow">FOR HUMANS</p><h3>企业博客</h3><p>FDE 实践、行业观察与技术笔记。</p></a><a href="mcp/index.html" data-route="/mcp/"><p class="eyebrow">FOR AGENTS</p><h3>MCP 公开知识服务</h3><p>查看能力、资料范围与接入说明。</p></a></div></section>\n    <!-- KNOWLEDGE END -->`;
    html = html.includes('<!-- KNOWLEDGE START -->') ? html.replace(/<!-- KNOWLEDGE START -->[\s\S]*?<!-- KNOWLEDGE END -->/, section) : html.replace('    <section class="about-band"', `    ${section}\n\n    <section class="about-band"`);
  }
  output.set(file, html);
}

output.set('blog/feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>晓渡智科博客</title><link>${base}/blog/</link><description>FDE 实践、行业观察与技术笔记</description><language>zh-CN</language><atom:link href="${base}/blog/feed.xml" rel="self" type="application/rss+xml"/>${articles.map(a => `<item><title>${esc(a.title)}</title><link>${base}/blog/${a.slug}/</link><guid isPermaLink="true">${base}/blog/${a.slug}/</guid><description>${esc(a.summary)}</description><pubDate>${new Date(`${a.date}T00:00:00+08:00`).toUTCString()}</pubDate><category>${esc(a.category)}</category></item>`).join('')}</channel></rss>\n`);

function plainText(html) {
  return html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, code) => code.startsWith('#x') ? String.fromCodePoint(parseInt(code.slice(2), 16)) : code.startsWith('#') ? String.fromCodePoint(Number(code.slice(1))) : ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' })[code.toLowerCase()]).replace(/\s+/g, ' ').trim();
}
const knowledge = [];
const urls = [];
for (const [file, html] of [...output].sort(([a], [b]) => a.localeCompare(b))) {
  if (!file.endsWith('.html') || file.startsWith('about/')) continue;
  const route = file === 'index.html' ? '/' : `/${file.replace(/index\.html$/, '')}`;
  urls.push(`${base}${route}`);
  const title = plainText(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  const text = plainText(html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '');
  const article = articles.find(a => route === `/blog/${a.slug}/`);
  const category = route.startsWith('/blog/') ? 'blog' : route.startsWith('/products/') ? 'products' : route.startsWith('/solutions/') ? 'solutions' : 'company';
  knowledge.push({ id: route === '/' ? 'company' : route.slice(1, -1).replaceAll('/', ':'), title, category, url: `${base}${route}`, updated: date, excerpt: article?.summary ?? text.slice(0, 150), text });
}
output.set('services/mcp/knowledge.json', `${JSON.stringify({ snapshotDate: date, documents: knowledge }, null, 2)}\n`);
output.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url => `<url><loc>${esc(url)}</loc></url>`).join('')}</urlset>\n`);
output.set('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

const stale = [];
let changed = 0;
for (const [file, content] of output) {
  const destination = path.join(root, file);
  let previous;
  try { previous = await readFile(destination, 'utf8'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (previous === content) continue;
  if (checking) stale.push(file);
  else { await mkdir(path.dirname(destination), { recursive: true }); await writeFile(destination, content); changed++; }
}
if (stale.length) { console.error(`Generated content is stale. Run pnpm build:\n${stale.join('\n')}`); process.exitCode = 1; }
else console.log(checking ? `Content verified: ${articles.length} articles, ${knowledge.length} public documents.` : `Built ${articles.length} articles and ${knowledge.length} public documents; ${changed} files updated.`);
