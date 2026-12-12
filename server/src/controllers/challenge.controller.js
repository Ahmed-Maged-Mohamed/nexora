import { asyncHandler, ok } from '../utils/errors.js';
import * as challengeService from '../services/challenge.service.js';
import * as adminService from '../services/admin.service.js';

export const list = asyncHandler(async (req, res) => {
  const data = await challengeService.listChallenges(req.query, req.user);
  ok(res, data);
});

export const getOne = asyncHandler(async (req, res) => {
  const challenge = await challengeService.getChallengeById(req.params.id, req.user);
  ok(res, { challenge });
});

export const create = asyncHandler(async (req, res) => {
  const challenge = await challengeService.createChallenge(req.user.companyProfile.id, req.body);
  ok(res, { challenge }, 201);
});

export const update = asyncHandler(async (req, res) => {
  const challenge = await challengeService.updateChallenge(req.params.id, req.user.companyProfile.id, req.body);
  ok(res, { challenge });
});

export const changeStatus = asyncHandler(async (req, res) => {
  const challenge = await challengeService.changeChallengeStatus(
    req.params.id,
    req.user.companyProfile.id,
    req.body.status
  );
  ok(res, { challenge });
});

export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await adminService.listCategories(true);
  ok(res, { categories });
});
