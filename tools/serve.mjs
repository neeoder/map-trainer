// Small web server for trying the site on this PC: node serve.mjs [port]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../docs/', import.meta.url)), tests = fileURLToPath(new URL('./', import.meta.url)), port = Number(process.argv[2] ?? 8796);
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
http.createServer((req, res) => {
  const where = decodeURIComponent(new URL(req.url, 'http://x').pathname), test = /^\/tools\/([\w-]+\.js)$/.exec(where); // tests that need a browser
  const file = test ? path.join(tests, test[1]) : path.join(root, where.replace(/\/$/, '/index.html'));
  if ((!test && !file.startsWith(root)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
