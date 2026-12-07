// Nexora backend: serves the frontend and the REST API on one port.
// Run with:  npm start   (Node.js 22.13+ — uses only built-in modules)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { match, pathExists, currentUser, cleanupSessions, HttpError } = require('./routes');
const { DB_PATH } = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';
const COOKIE_SECURE = process.env.COOKIE_SECURE === 'true'; // set to true when served over HTTPS
const FRONTEND = path.join(__dirname, '..', 'frontend');
const MAX_BODY = 100 * 1024;

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.webp': 'image/webp' };

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
};

// ---- simple in-memory rate limit for sign-in / sign-up (per IP)
const attempts = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const a = attempts.get(ip) || { n: 0, reset: now + 15 * 60000 };
  if (now > a.reset) { a.n = 0; a.reset = now + 15 * 60000; }
  a.n++;
  attempts.set(ip, a);
  return a.n > 30;
}

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) { try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* ignore bad cookie */ } }
  }
  return out;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    if (req.method === 'GET' || req.method === 'HEAD') return resolve({});
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new HttpError(413, 'Request is too large.')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        const v = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(v && typeof v === 'object' && !Array.isArray(v) ? v : {});
      } catch { reject(new HttpError(400, 'Invalid JSON.')); }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, body) {
  const data = JSON.stringify(body);
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Length': Buffer.byteLength(data) });
  res.end(data);
}

async function handleApi(req, res, pathname) {
  const found = match(req.method, pathname);
  if (!found) {
    return sendJson(res, pathExists(pathname) ? 405 : 404, { error: 'Not found.' });
  }
  // CSRF protection: browsers can't send this custom header cross-site without a CORS preflight,
  // and this server never answers preflights.
  if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'nexora') {
    return sendJson(res, 403, { error: 'Missing request header.' });
  }
  if (pathname.startsWith('/api/auth/') && pathname !== '/api/auth/logout' && rateLimited(req.socket.remoteAddress)) {
    return sendJson(res, 429, { error: 'Too many attempts. Please wait a few minutes and try again.' });
  }

  const cookies = [];
  res.setCookie = (name, value, { maxAge }) => {
    cookies.push(`${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${COOKIE_SECURE ? '; Secure' : ''}`);
  };
  req.body = await readJson(req);
  req.cookies = parseCookies(req.headers.cookie);
  req.params = found.params;
  req.user = currentUser(req);

  const result = await found.handler(req, res);
  if (cookies.length) res.setHeader('Set-Cookie', cookies);
  if (result && result.status && result.body) return sendJson(res, result.status, result.body);
  return sendJson(res, 200, result ?? { ok: true });
}

function serveStatic(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
  const file = path.resolve(FRONTEND, rel);
  if (!file.startsWith(FRONTEND + path.sep)) { res.writeHead(403); return res.end(); } // block ../ tricks
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Content-Length': st.size, 'Cache-Control': 'no-cache' });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end(); }

  try {
    if (pathname.startsWith('/api/')) await handleApi(req, res, pathname);
    else serveStatic(req, res, pathname);
  } catch (e) {
    if (e instanceof HttpError) return sendJson(res, e.status, { error: e.message });
    console.error(e);
    if (!res.headersSent) sendJson(res, 500, { error: 'Something went wrong on the server.' });
  }
});

cleanupSessions();
setInterval(cleanupSessions, 60 * 60000).unref();

server.listen(PORT, HOST, () => {
  console.log(`Nexora running at http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}`);
  console.log(`Database: ${DB_PATH}`);
});
