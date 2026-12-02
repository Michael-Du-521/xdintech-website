import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const articles = JSON.parse(await readFile(path.join(root, 'content/articles.json'), 'utf8'));
const newPages = ['blog/index.html', 'mcp/index.html', ...articles.map(a => `blog/${a.slug}/index.html`)];

test('new content has unique canonical URLs, metadata, one main heading and the original brand', async () => {
  const canonical = new Set();
  for (const page of newPages) {
    const html = await readFile(path.join(root, page), 'utf8');
    assert.equal((html.match(/<h1\b/g) || []).length, 1, page);
    assert.match(html, /<html lang="zh-CN">/);
    assert.match(html, /assets\/brand-black\.svg/);
    assert.match(html, /assets\/site\.css/);
    assert.match(html, /name="description"/);
    const url = html.match(/rel="canonical" href="([^"]+)"/)[1];
    assert.equal(url, `https://www.xdintech.cn/${page.replace('index.html', '')}`);
    assert.ok(!canonical.has(url)); canonical.add(url);
    for (const match of html.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^(https?:|mailto:|data:)/.test(match[1])) continue;
      const pathname = match[1].split('#')[0];
      await assert.doesNotReject(access(path.resolve(root, path.dirname(page), pathname)), `${page}: ${pathname}`);
    }
  }
});

test('existing shared navigation includes the new destinations', async () => {
  const files = ['index.html', 'products/index.html', 'solutions/index.html', 'solutions/education/index.html', 'solutions/eldercare/index.html'];
  for (const product of ['guangsha', 'shengsheng', 'wangnian', 'zhiyin', 'chenghuan']) files.push(`products/${product}/index.html`);
  for (const page of files) {
    const html = await readFile(path.join(root, page), 'utf8');
    const nav = html.match(/<nav class="site-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.match(nav, /data-route="\/blog\/"/);
    assert.match(nav, /data-route="\/mcp\/"/);
  }
});

test('articles are crawlable without JavaScript, with RSS and a consistent knowledge snapshot', async () => {
  const feed = await readFile(path.join(root, 'blog/feed.xml'), 'utf8');
  const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
  const knowledge = JSON.parse(await readFile(path.join(root, 'services/mcp/knowledge.json'), 'utf8'));
  assert.equal((feed.match(/<item>/g) || []).length, 3);
  assert.equal(knowledge.documents.length, 15);
  for (const article of articles) {
    const url = `https://www.xdintech.cn/blog/${article.slug}/`;
    const html = await readFile(path.join(root, `blog/${article.slug}/index.html`), 'utf8');
    assert.ok(html.includes(article.sections[0].paragraphs[0]));
    assert.ok(feed.includes(url)); assert.ok(sitemap.includes(url));
    const document = knowledge.documents.find(d => d.url === url);
    assert.ok(document.text.includes(article.sections[0].paragraphs[0]));
    assert.ok(!document.text.includes('跳到正文'));
    const structured = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(structured.mainEntityOfPage, url);
  }
});
