import { notificationsService } from './notifications.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.js';

export const list = async (req, res, next) => {
  try {
    const result = await notificationsService.list(req.query, req.user);
    return paginatedResponse(res, result.data, result.meta);
  } catch (err) {
    next(err);
  }
};

export const getUnreadCount = async (req, res, next) => {
  try {
    const result = await notificationsService.getUnreadCount(req.user);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};

export const markRead = async (req, res, next) => {
  try {
    const notification = await notificationsService.markRead(req.params.id, req.user);
    return successResponse(res, notification);
  } catch (err) {
    next(err);
  }
};

export const markAllRead = async (req, res, next) => {
  try {
    const result = await notificationsService.markAllRead(req.user);
    return successResponse(res, result);
  } catch (err) {
    next(err);
  }
};
