import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';

export const SESSION_COOKIE = 'nexora_token';

export function signSessionCookie(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: '7d' });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true, // Prevents JS access (XSS protection, NFR-01)
    sameSite: 'lax',
    secure: env.cookieSecure,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookieSecure,
    path: '/',
  });
}

async function loadUserFromCookie(req) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    return await prisma.user.findUnique({
      where: { id: Number(payload.sub) },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        studentProfile: true,
        companyProfile: true,
      },
    });
  } catch {
    return null;
  }
}

export async function optionalAuth(req, _res, next) {
  req.user = await loadUserFromCookie(req);
  if (req.user?.status === 'SUSPENDED') req.user = null;
  next();
}

// FR-09 & BR-03: Check account status on every protected request
export async function requireAuth(req, _res, next) {
  try {
    const user = await loadUserFromCookie(req);
    if (!user) throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.');
    if (user.status === 'SUSPENDED') {
      throw new AppError(403, 'ACCOUNT_SUSPENDED', 'Your account has been suspended.');
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export const requireRole = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new AppError(403, 'FORBIDDEN', 'You are not allowed to perform this action.'));
  }
  next();
};

// FR-18 & BR-04: Only approved companies can create/publish challenges
export function requireApprovedCompany(req, _res, next) {
  if (req.user?.role !== 'COMPANY' || req.user.companyProfile?.verificationStatus !== 'APPROVED') {
    return next(new AppError(403, 'COMPANY_NOT_APPROVED', 'Only approved companies can perform this action.'));
  }
  next();
}
