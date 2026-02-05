import { Router } from 'express';
import { ReportController } from './report.controller';

const router = Router();

router.get('/sales-summary', ReportController.getSalesSummary);
router.get('/popular-items', ReportController.getPopularItems);
router.get('/discount-usage', ReportController.getDiscountUsage);
router.get('/daily-revenue', ReportController.getDailyRevenue);

export default router;
