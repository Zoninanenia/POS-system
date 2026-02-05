import { Request, Response, NextFunction } from 'express';
import { ReportService } from './report.service';
import { reportQuerySchema } from './report.schema';

export class ReportController {

    static async getSalesSummary(req: Request, res: Response, next: NextFunction) {
        try {
            const { startDate, endDate } = reportQuerySchema.parse(req.query);
            const start = startDate ? new Date(startDate) : undefined;
            const end = endDate ? new Date(endDate) : undefined;

            const result = await ReportService.getSalesSummary(start, end);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getPopularItems(req: Request, res: Response, next: NextFunction) {
        try {
            const { startDate, endDate, limit } = reportQuerySchema.parse(req.query);
            const start = startDate ? new Date(startDate) : undefined;
            const end = endDate ? new Date(endDate) : undefined;

            const result = await ReportService.getPopularItems(start, end, limit);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getDiscountUsage(req: Request, res: Response, next: NextFunction) {
        try {
            const { startDate, endDate } = reportQuerySchema.parse(req.query);
            const start = startDate ? new Date(startDate) : undefined;
            const end = endDate ? new Date(endDate) : undefined;

            const result = await ReportService.getDiscountUsage(start, end);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }

    static async getDailyRevenue(req: Request, res: Response, next: NextFunction) {
        try {
            const { startDate, endDate } = reportQuerySchema.parse(req.query);
            const start = startDate ? new Date(startDate) : undefined;
            const end = endDate ? new Date(endDate) : undefined;

            const result = await ReportService.getDailyRevenue(start, end);
            res.json({ success: true, data: result });
        } catch (error) {
            next(error);
        }
    }
}
