import { z } from 'zod';

export const createProductSchema = z.object({
    name: z.string().min(1, 'Product name is required'),
    price: z.number().positive('Price must be positive'),
    isAvailable: z.boolean().optional().default(true)
});

export const updateProductSchema = z.object({
    name: z.string().min(1).optional(),
    price: z.number().positive().optional(),
    isAvailable: z.boolean().optional()
});

export const productQuerySchema = z.object({
    isAvailable: z.enum(['true', 'false']).optional()
});
