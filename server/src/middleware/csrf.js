import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export const CSRF_COOKIE = 'nexora_csrf';

// NFR-02: Double-submit CSRF cookie + X-CSRF-Token header check
export function issueCsrfToken(req, res) {
  const token = req.cookies?.[CSRF_COOKIE] || crypto.randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false, // Must be readable so the SPA can echo it or store it in memory
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
  });
  return token;
}

export function verifyCsrf(req, _res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || cookieToken.length !== headerToken.length) {
    return next(new AppError(403, 'INVALID_CSRF_TOKEN', 'Missing or invalid CSRF token.'));
  }

  const valid = crypto.timingSafeEqual(Buffer.from(cookieToken), Buffer.from(headerToken));
  if (!valid) {
    return next(new AppError(403, 'INVALID_CSRF_TOKEN', 'Missing or invalid CSRF token.'));
  }
  next();
}
