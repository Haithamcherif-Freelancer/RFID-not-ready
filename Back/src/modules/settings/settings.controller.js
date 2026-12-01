import { settingsService } from './settings.service.js';
import { successResponse } from '../../utils/response.js';

export const getAll = async (req, res, next) => {
  try {
    const settings = await settingsService.getAll();
    return successResponse(res, settings);
  } catch (err) {
    next(err);
  }
};

export const update = async (req, res, next) => {
  try {
    const updated = await settingsService.update(req.body);
    return successResponse(res, updated);
  } catch (err) {
    next(err);
  }
};
