import { handleDemoRequest } from './demoApi.js';

// True only in the static GitHub Pages demo build (VITE_DEMO_MODE=true)
export const IS_DEMO = import.meta.env.VITE_DEMO_MODE === 'true';

// Single tiny fetch wrapper for the NEXORA REST API (SRS 5.3 + NFR-02 CSRF)
let csrfToken = null;

export async function ensureCsrf() {
  if (IS_DEMO) return 'demo-csrf-token';
  if (csrfToken) return csrfToken;
  const res = await fetch('/api/auth/csrf', { credentials: 'include' });
  const json = await res.json();
  csrfToken = json.data?.csrfToken || null;
  return csrfToken;
}

async function request(method, path, body) {
  if (IS_DEMO) return handleDemoRequest(method, path, body);

  const headers = {};
  if (method !== 'GET' && method !== 'HEAD') {
    headers['X-CSRF-Token'] = await ensureCsrf();
  }

  let payload;
  if (body instanceof FormData) {
    payload = body; // Browser sets multipart/form-data boundary automatically
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'include', // Send HttpOnly JWT + CSRF cookies
      headers,
      body: payload,
    });
  } catch {
    // fetch only throws when the server can't be reached at all
    throw new Error("Can't reach the NEXORA server. Check your connection and try again.");
  }

  const json = await res.json().catch(() => ({ success: false, error: { message: 'Invalid server response' } }));
  if (!res.ok || !json.success) {
    const err = new Error(json.error?.message || 'Request failed');
    err.code = json.error?.code;
    err.details = json.error?.details;
    err.status = res.status;
    throw err;
  }
  return json.data;
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  patch: (path, body) => request('PATCH', path, body),
  del: (path) => request('DELETE', path),
};
