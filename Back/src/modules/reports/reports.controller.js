import { reportsService } from './reports.service.js';
import { successResponse } from '../../utils/response.js';

export const getDashboardSummary = async (req, res, next) => {
  try {
    const summary = await reportsService.getDashboardSummary();
    return successResponse(res, summary);
  } catch (err) {
    next(err);
  }
};

export const getOrderStats = async (req, res, next) => {
  try {
    const stats = await reportsService.getOrderStats(req.query);
    return successResponse(res, stats);
  } catch (err) {
    next(err);
  }
};

export const getPickingPerformance = async (req, res, next) => {
  try {
    const perf = await reportsService.getPickingPerformance(req.query);
    return successResponse(res, perf);
  } catch (err) {
    next(err);
  }
};

export const getStockReport = async (req, res, next) => {
  try {
    const report = await reportsService.getStockReport();
    return successResponse(res, report);
  } catch (err) {
    next(err);
  }
};

export const exportData = async (req, res, next) => {
  try {
    const { type, format = 'csv' } = req.query;
    const data = await reportsService.exportData(type, format, req.query);

    if (format === 'csv') {
      const headers = Object.keys(data[0] || {}).join(',');
      const rows = data.map((item) => Object.values(item).map((v) => `"${v}"`).join(','));
      const csvContent = [headers, ...rows].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="${type}-export-${Date.now()}.csv"`);
      return res.status(200).send(csvContent);
    }

    return successResponse(res, data);
  } catch (err) {
    next(err);
  }
};

export const getAnalytics = async (req, res, next) => {
  try {
    const data = await reportsService.getAnalytics();
    return successResponse(res, data);
  } catch (err) {
    next(err);
  }
};
