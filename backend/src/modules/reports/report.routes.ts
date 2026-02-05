import { Router } from 'express';
import { ReportController } from './report.controller';

const router = Router();



/**
 * @swagger
 * /reports/sales-summary:
 *   get:
 *     summary: Get sales summary
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Sales summary data
 */
router.get('/sales-summary', ReportController.getSalesSummary);

/**
 * @swagger
 * /reports/popular-items:
 *   get:
 *     summary: Get popular items
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Popular items list
 */
router.get('/popular-items', ReportController.getPopularItems);

/**
 * @swagger
 * /reports/discount-usage:
 *   get:
 *     summary: Get discount usage
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Discount usage statistics
 */
router.get('/discount-usage', ReportController.getDiscountUsage);

/**
 * @swagger
 * /reports/daily-revenue:
 *   get:
 *     summary: Get daily revenue
 *     tags: [Reports]
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Daily revenue data
 */
router.get('/daily-revenue', ReportController.getDailyRevenue);

export default router;
