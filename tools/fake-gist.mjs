// A stand-in for the part of GitHub that the sync uses, so that it can be tested without an account: node tools/fake-gist.mjs [port]
// It answers with the same status codes and headers. `mode` makes it fail: 'offline', or a status such as 401, 403, 404, 429, 500.
import http from 'node:http';
import { pathToFileURL } from 'node:url';

export const KEY = `github_pat_${'TESTONLY'.repeat(6)}`;
export function fakeGitHub(port = 8797) {
  const gists = new Map(), log = []; let n = 0;
  const git = { gists, log, mode: 'ok', delay: 0, anonymous: 'ok', keys: new Set([KEY]) };
  const view = (g) => ({ id: g.id, description: g.description, public: g.public, created_at: g.created_at, html_url: `https://gist.github.com/tester/${g.id}`, owner: { login: 'tester' }, files: Object.fromEntries(Object.entries(g.files).map(([name, content]) => [name, { filename: name, size: content.length, truncated: false, content }])) });
  const server = http.createServer(async (req, res) => {
    let text = ''; for await (const part of req) text += part;
    const cors = { 'access-control-allow-origin': '*', 'access-control-expose-headers': 'ETag, Retry-After, X-RateLimit-Remaining', 'x-ratelimit-remaining': '4999' };
    const answer = (status, body, more = {}) => { res.writeHead(status, { ...cors, 'content-type': 'application/json', 'cache-control': 'private, max-age=60', ...more }); res.end(body === undefined ? undefined : JSON.stringify(body)); };
    if (req.method === 'OPTIONS') { res.writeHead(204, { ...cors, 'access-control-allow-headers': 'Authorization, Content-Type, Accept-Encoding, X-GitHub-Api-Version', 'access-control-allow-methods': 'GET, POST, PATCH, PUT, DELETE' }); return res.end(); }
    const { pathname } = new URL(req.url, 'http://x'), key = req.headers.authorization?.replace('Bearer ', '');
    log.push({ method: req.method, path: pathname, bytes: text.length, key: !!key, at: Date.now() });
    await new Promise((r) => setTimeout(r, git.delay));
    if (git.mode === 'offline') return req.socket.destroy();
    if (git.mode !== 'ok') return answer(+git.mode, { message: 'made to fail' }, git.mode === '429' ? { 'retry-after': '60' } : {});
    const raw = /^\/raw\/[\w-]+\/(\w+)\/raw\/([\w.-]+)$/.exec(pathname);
    if (raw) { const f = gists.get(raw[1])?.files[raw[2]]; res.writeHead(f ? 200 : 404, { 'access-control-allow-origin': '*' }); return res.end(f ?? '404'); }
    if (key && !git.keys.has(key)) return answer(401, { message: 'Bad credentials' });
    const id = /^\/gists\/(\w+)$/.exec(pathname)?.[1], g = gists.get(id);
    if (!key) { if (git.anonymous !== 'ok') return answer(403, { message: 'API rate limit exceeded' }, { 'x-ratelimit-remaining': '0' }); if (req.method !== 'GET') return answer(401, { message: 'Requires authentication' }); }
    if (pathname === '/gists' && req.method === 'GET') return answer(200, [...gists.values()].map((x) => { const v = view(x); for (const f of Object.values(v.files)) delete f.content; return v; }));
    if (pathname === '/gists' && req.method === 'POST') {
      const b = JSON.parse(text), one = { id: (++n).toString(16).padStart(32, 'a'), description: b.description, public: b.public, created_at: new Date().toISOString(), files: Object.fromEntries(Object.entries(b.files).map(([k, f]) => [k, f.content])), versions: 1 };
      gists.set(one.id, one); return answer(201, view(one));
    }
    if (!g) return answer(404, { message: 'Not Found' });
    if (req.method === 'GET') return answer(200, view(g));
    if (req.method === 'PATCH') { for (const [k, f] of Object.entries(JSON.parse(text).files)) if (f) g.files[k] = f.content; else delete g.files[k]; g.versions++; return answer(200, view(g)); }
    if (req.method === 'DELETE') { gists.delete(id); return answer(204); }
    answer(404, { message: 'Not Found' });
  });
  return new Promise((ok, no) => { server.on('error', no); server.listen(port, '127.0.0.1', () => ok(Object.assign(git, { stop: () => { server.closeAllConnections(); server.close(); } }))); });
}
/** Runs in the page before anything else and sends what is meant for GitHub to the stand-in. */
export const redirect = (port = 8797) => `() => { const real = window.fetch; window.fetch = (u, o) => real(typeof u === 'string' ? u.replace('https://api.github.com', 'http://localhost:${port}').replace('https://gist.githubusercontent.com', 'http://localhost:${port}/raw') : u, o); }`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { await fakeGitHub(Number(process.argv[2] ?? 8797)); console.log('the stand-in for GitHub is running, key:', KEY); }
