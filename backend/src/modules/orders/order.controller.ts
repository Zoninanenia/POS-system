import { Request, Response, NextFunction } from 'express';
import { OrderService } from './order.service';
import { createOrderSchema, updateStatusSchema, orderQuerySchema } from './order.schema';

export class OrderController {

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const validated = createOrderSchema.parse(req.body);
            const order = await OrderService.createOrder(validated);
            res.status(201).json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    }

    static async list(req: Request, res: Response, next: NextFunction) {
        try {
            const validated = orderQuerySchema.parse(req.query);
            const result = await OrderService.getOrders(validated);
            res.json({ success: true, ...result });
        } catch (error) {
            next(error);
        }
    }

    static async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const order = await OrderService.getOrderById(req.params.id as string);
            res.json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    }

    static async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const { status } = updateStatusSchema.parse(req.body);
            const order = await OrderService.updateStatus(req.params.id as string, status);
            res.json({ success: true, data: order });
        } catch (error) {
            next(error);
        }
    }
}
