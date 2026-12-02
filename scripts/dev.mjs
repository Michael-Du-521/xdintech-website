import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../services/mcp/worker.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };

export async function startDevServer({ port = 4173 } = {}) {
  const server = createServer(async (incoming, outgoing) => {
    try {
      const requestUrl = `http://${incoming.headers.host}${incoming.url}`;
      const url = new URL(requestUrl);
      if (url.pathname === '/mcp' || url.pathname === '/health') {
        const options = { method: incoming.method, headers: incoming.headers };
        if (!['GET', 'HEAD'].includes(incoming.method)) { options.body = Readable.toWeb(incoming); options.duplex = 'half'; }
        const response = await worker.fetch(new Request(requestUrl, options), { LOCAL_DEV: 'true' });
        outgoing.writeHead(response.status, Object.fromEntries(response.headers));
        if (response.body) Readable.fromWeb(response.body).pipe(outgoing); else outgoing.end();
        return;
      }
      if (!['GET', 'HEAD'].includes(incoming.method)) { outgoing.writeHead(405, { Allow: 'GET, HEAD' }); outgoing.end(); return; }
      const pathname = decodeURIComponent(url.pathname);
      if (!/^\/(?:$|index\.html$|robots\.txt$|sitemap\.xml$|(?:assets|products|solutions|about|blog|mcp)\/)/.test(pathname) || pathname.split('/').some(p => p.startsWith('.') || p.includes('\\')) || pathname.includes('\0')) {
        outgoing.writeHead(404); outgoing.end('Not found'); return;
      }
      const filename = path.resolve(root, `.${pathname}`);
      const relative = path.relative(root, filename);
      if (relative.startsWith('..') || path.isAbsolute(relative)) { outgoing.writeHead(404); outgoing.end(); return; }
      const info = await stat(filename);
      if (info.isDirectory() && !pathname.endsWith('/')) { outgoing.writeHead(308, { Location: `${url.pathname}/${url.search}` }); outgoing.end(); return; }
      const file = info.isDirectory() ? path.join(filename, 'index.html') : filename;
      const body = await readFile(file);
      outgoing.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      outgoing.end(incoming.method === 'HEAD' ? undefined : body);
    } catch (error) {
      outgoing.writeHead(error.code === 'ENOENT' ? 404 : 500);
      outgoing.end(error.code === 'ENOENT' ? 'Not found' : 'Local preview error');
    }
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(port, '127.0.0.1', resolve); });
  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = await startDevServer({ port: Number(process.env.PORT || 4173) });
  console.log(`Local: http://127.0.0.1:${server.address().port}/`);
  console.log(`Blog: http://127.0.0.1:${server.address().port}/blog/`);
  console.log(`MCP introduction: http://127.0.0.1:${server.address().port}/mcp/`);
  console.log(`MCP endpoint: http://127.0.0.1:${server.address().port}/mcp`);
}
