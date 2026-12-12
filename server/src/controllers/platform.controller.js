import { asyncHandler, ok } from '../utils/errors.js';
import * as adminService from '../services/admin.service.js';
import * as notificationService from '../services/notification.service.js';

// Public
export const publicOverview = asyncHandler(async (_req, res) => {
  ok(res, await adminService.getPublicOverview());
});

export const listApprovedCompanies = asyncHandler(async (_req, res) => {
  ok(res, { companies: await adminService.listApprovedCompanies() });
});

export const submitContact = asyncHandler(async (req, res) => {
  const message = await adminService.submitContactMessage(req.body);
  ok(res, { message }, 201);
});

// Dashboard
export const dashboard = asyncHandler(async (req, res) => {
  ok(res, await adminService.getDashboard(req.user));
});

// Notifications
export const listNotifications = asyncHandler(async (req, res) => {
  ok(res, { notifications: await notificationService.listNotifications(req.user.id) });
});

export const markRead = asyncHandler(async (req, res) => {
  await notificationService.markNotificationRead(req.user.id, req.params.id);
  ok(res, { message: 'Notification marked as read.' });
});

export const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllNotificationsRead(req.user.id);
  ok(res, { message: 'All notifications marked as read.' });
});

// Reports
export const createReport = asyncHandler(async (req, res) => {
  const report = await adminService.createReport(req.user.id, req.body);
  ok(res, { report }, 201);
});

// Admin endpoints (FR-43..48)
export const listUsers = asyncHandler(async (req, res) => {
  ok(res, { users: await adminService.listUsers(req.query) });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserStatus(req.user.id, req.params.id, req.body.status);
  ok(res, { user });
});

export const listCompanies = asyncHandler(async (_req, res) => {
  ok(res, { companies: await adminService.listCompaniesForAdmin() });
});

export const verifyCompany = asyncHandler(async (req, res) => {
  const company = await adminService.verifyCompany(req.user.id, req.params.id, req.body);
  ok(res, { company });
});

export const listAllChallenges = asyncHandler(async (_req, res) => {
  ok(res, { challenges: await adminService.listAllChallengesAdmin() });
});

export const moderateChallenge = asyncHandler(async (req, res) => {
  const challenge = await adminService.moderateChallenge(req.params.id, req.body);
  ok(res, { challenge });
});

export const listAllCategories = asyncHandler(async (_req, res) => {
  ok(res, { categories: await adminService.listCategories(false) });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await adminService.createCategory(req.body);
  ok(res, { category }, 201);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await adminService.updateCategory(req.params.id, req.body);
  ok(res, { category });
});

export const listReports = asyncHandler(async (_req, res) => {
  ok(res, { reports: await adminService.listReports() });
});

export const updateReport = asyncHandler(async (req, res) => {
  const report = await adminService.updateReport(req.params.id, req.body);
  ok(res, { report });
});
