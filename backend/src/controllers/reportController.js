import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getComprehensiveReportsService,
  getDashboardSummaryService,
} from '../services/reportService.js';
import { getOrCreateSettings } from '../services/orderService.js';

export const getAdminDashboard = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  const summary = await getDashboardSummaryService(settings.lowStockThreshold);
  res.json({ success: true, summary });
});

export const getAdminReports = asyncHandler(async (req, res) => {
  const reports = await getComprehensiveReportsService({ days: req.query.days || 30 });
  res.json({ success: true, reports });
});

