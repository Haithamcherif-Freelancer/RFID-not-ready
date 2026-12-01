import { pickingService } from './picking.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await pickingService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getMySession = async (req, res, next) => {
  try {
    const session = await pickingService.getMySession(req.user);
    return successResponse(res, session);
  } catch (err) {
    next(err);
  }
};

export const getById = async (req, res, next) => {
  try {
    const session = await pickingService.getById(req.params.id, req.user);
    return successResponse(res, session);
  } catch (err) {
    next(err);
  }
};

export const getTasks = async (req, res, next) => {
  try {
    const tasks = await pickingService.getTasks(req.params.id, req.user);
    return successResponse(res, tasks);
  } catch (err) {
    next(err);
  }
};

export const create = async (req, res, next) => {
  try {
    const session = await pickingService.create(req.body, req.user);
    return successResponse(res, session, 201);
  } catch (err) {
    next(err);
  }
};

export const assignWorker = async (req, res, next) => {
  try {
    const session = await pickingService.assignWorker(req.params.id, req.body.workerId, req.user);
    return successResponse(res, session);
  } catch (err) {
    next(err);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const result = await pickingService.updateTask(
      req.params.id,
      req.params.taskId,
      req.body,
      req.user
    );
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const complete = async (req, res, next) => {
  try {
    const session = await pickingService.complete(req.params.id, req.user);
    return successResponse(res, session);
  } catch (err) {
    next(err);
  }
};

export const abandon = async (req, res, next) => {
  try {
    const session = await pickingService.abandon(req.params.id, req.user);
    return successResponse(res, session);
  } catch (err) {
    next(err);
  }
};
