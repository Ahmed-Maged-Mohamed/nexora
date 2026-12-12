import { asyncHandler, ok } from '../utils/errors.js';
import { issueCsrfToken } from '../middleware/csrf.js';
import { signSessionCookie, clearSessionCookie } from '../middleware/auth.js';
import * as authService from '../services/auth.service.js';

export const getCsrf = (req, res) => ok(res, { csrfToken: issueCsrfToken(req, res) });

export const register = asyncHandler(async (req, res) => {
  const user = await authService.registerUser(req.body);
  signSessionCookie(res, user);
  ok(res, { user }, 201);
});

export const login = asyncHandler(async (req, res) => {
  const user = await authService.loginUser(req.body);
  signSessionCookie(res, user);
  ok(res, { user });
});

export const logout = (_req, res) => {
  clearSessionCookie(res);
  ok(res, { message: 'Logged out successfully.' });
};

export const me = (req, res) => ok(res, { user: req.user });

export const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  ok(res, { message: 'Password updated.' });
});

export const updateStudentProfile = asyncHandler(async (req, res) => {
  const profile = await authService.updateStudentProfile(req.user.id, req.body);
  ok(res, { profile });
});

export const updateCompanyProfile = asyncHandler(async (req, res) => {
  const profile = await authService.updateCompanyProfile(req.user.id, req.body);
  ok(res, { profile });
});
