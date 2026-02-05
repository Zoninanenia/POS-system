import { z } from 'zod';
import { OrderStatus } from '@prisma/client';

export const createOrderSchema = z.object({
    items: z.array(z.object({
        productName: z.string().min(1, 'Product name is required'),
        quantity: z.number().int().positive('Quantity must be a positive integer'),
        price: z.number().positive('Price must be positive') // Changed from unitPrice to match frontend
    })).min(1, 'Order must have at least one item'),
    discountCode: z.string().optional()
});

export const updateStatusSchema = z.object({
    status: z.nativeEnum(OrderStatus)
});

export const orderQuerySchema = z.object({
    page: z.string().optional().transform(val => val ? parseInt(val) : 1),
    limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
    status: z.nativeEnum(OrderStatus).optional(),
    startDate: z.string().datetime().optional().transform(str => str ? new Date(str) : undefined),
    endDate: z.string().datetime().optional().transform(str => str ? new Date(str) : undefined)
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
