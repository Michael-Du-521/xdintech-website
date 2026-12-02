import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { startDevServer } from '../scripts/dev.mjs';
import worker from '../services/mcp/worker.mjs';

let server;
let origin;
let client;
before(async () => {
  server = await startDevServer({ port: 0 });
  origin = `http://127.0.0.1:${server.address().port}`;
  client = new Client({ name: 'xdintech-mvp-verification', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${origin}/mcp`)));
});
after(async () => { await client?.close(); if (server) await new Promise(resolve => server.close(resolve)); });

test('an official MCP client initializes and discovers three read-only tools', async () => {
  assert.equal(client.getServerVersion().name, 'xdintech-public-knowledge');
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name).sort(), ['list_documents', 'read_document', 'search_knowledge']);
  for (const tool of tools) { assert.equal(tool.annotations.readOnlyHint, true); assert.equal(tool.annotations.destructiveHint, false); }
});

test('Chinese product search leads to a complete document with a canonical source', async () => {
  const search = await client.callTool({ name: 'search_knowledge', arguments: { query: '广厦', limit: 5 } });
  const entry = search.structuredContent.results.find(d => d.id === 'products:guangsha');
  assert.ok(entry, 'the product page should be discoverable');
  assert.equal(entry.url, 'https://www.xdintech.cn/products/guangsha/');
  const result = await client.callTool({ name: 'read_document', arguments: { id: entry.id } });
  assert.equal(result.isError, undefined);
  assert.match(result.structuredContent.document.text, /养老/);
  assert.equal(result.structuredContent.document.url, entry.url);
  assert.equal(result.structuredContent.snapshotDate, '2026-12-03');
});

test('blog articles and the resource index share the same public snapshot', async () => {
  const listed = await client.callTool({ name: 'list_documents', arguments: { category: 'blog' } });
  assert.equal(listed.structuredContent.documents.length, 4);
  assert.ok(listed.structuredContent.documents.some(d => d.id === 'blog:connect-to-xdintech-with-mcp'));
  const resources = await client.listResources();
  assert.ok(resources.resources.some(r => r.uri === 'xdintech://documents'));
  const resource = await client.readResource({ uri: 'xdintech://documents' });
  const data = JSON.parse(resource.contents[0].text);
  assert.equal(data.documents.filter(d => d.category === 'blog').length, 4);
  assert.ok(data.documents.every(d => d.url.startsWith('https://www.xdintech.cn/')));
});

test('empty results, nonexistent documents and invalid inputs are explicit', async () => {
  const missing = await client.callTool({ name: 'search_knowledge', arguments: { query: 'qzxv9876nonexistent' } });
  assert.deepEqual(missing.structuredContent.results, []);
  const unknown = await client.callTool({ name: 'read_document', arguments: { id: '../../.env' } });
  assert.equal(unknown.isError, true);
  const blank = await client.callTool({ name: 'search_knowledge', arguments: { query: '   ' } });
  assert.equal(blank.isError, true);
  const oversizedLimit = await client.callTool({ name: 'search_knowledge', arguments: { query: 'AI', limit: 1000 } });
  assert.equal(oversizedLimit.isError, true);
});

test('independent clients can make concurrent stateless requests', async () => {
  await Promise.all(['知音', '忘年', '承欢'].map(async query => {
    const other = new Client({ name: `client-${query}`, version: '1.0.0' });
    try {
      await other.connect(new StreamableHTTPClientTransport(new URL(`${origin}/mcp`)));
      const result = await other.callTool({ name: 'search_knowledge', arguments: { query, limit: 3 } });
      assert.ok(result.structuredContent.results.some(d => d.title.includes(query)));
    } finally { await other.close(); }
  }));
});

test('human documentation and the machine endpoint are different routes', async () => {
  const human = await fetch(`${origin}/mcp/`);
  assert.equal(human.status, 200);
  assert.match(human.headers.get('content-type'), /text\/html/);
  assert.match(await human.text(), /接入准备中/);
  const machine = await fetch(`${origin}/mcp`);
  assert.equal(machine.status, 405);
  assert.match(machine.headers.get('allow'), /POST/);
  const health = await fetch(`${origin}/health`);
  assert.equal((await health.json()).mode, 'public-read-only');
});

test('the website root serves the homepage with working knowledge destinations', async () => {
  const home = await fetch(`${origin}/`);
  assert.equal(home.status, 200);
  const html = await home.text();
  assert.match(html, /把 AI 带进/);
  assert.match(html, /data-route="\/blog\/"/);
  assert.match(html, /data-route="\/mcp\/"/);
});

test('origins and host names are validated, including preflight requests', async () => {
  const blocked = await worker.fetch(new Request('https://mcp.xdintech.cn/mcp', { method: 'OPTIONS', headers: { Origin: 'https://malicious.invalid' } }));
  assert.equal(blocked.status, 403);
  assert.equal(blocked.headers.get('Access-Control-Allow-Origin'), null);
  const allowed = await worker.fetch(new Request('https://mcp.xdintech.cn/mcp', { method: 'OPTIONS', headers: { Origin: 'https://www.xdintech.cn' } }));
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('Access-Control-Allow-Origin'), 'https://www.xdintech.cn');
  const host = await worker.fetch(new Request('https://attacker.invalid/mcp'));
  assert.equal(host.status, 403);
  const forgedHeader = await worker.fetch(new Request('https://mcp.xdintech.cn/mcp', { headers: { Host: 'attacker.invalid' } }));
  assert.equal(forgedHeader.status, 403);
});

test('malformed JSON and excessive request bodies are rejected by the transport', async () => {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' };
  const malformed = await fetch(`${origin}/mcp`, { method: 'POST', headers, body: '{bad-json' });
  assert.equal(malformed.status, 400);
  const oversized = await fetch(`${origin}/mcp`, { method: 'POST', headers, body: JSON.stringify({ payload: 'x'.repeat(40000) }) });
  assert.equal(oversized.status, 413);
  const unknownRoute = await worker.fetch(new Request('https://mcp.xdintech.cn/mcp/'));
  assert.equal(unknownRoute.status, 404);
});

test('the local preview never serves repository internals or runtime source', async () => {
  for (const file of ['/.git/config', '/package.json', '/content/articles.json', '/services/mcp/knowledge.json', '/assets/%2e%2e%5cpackage.json']) {
    assert.equal((await fetch(`${origin}${file}`)).status, 404, file);
  }
});
