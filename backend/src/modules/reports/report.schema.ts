import { z } from 'zod';

export const reportQuerySchema = z.object({
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
    limit: z.string().optional().transform(val => val ? parseInt(val) : 5)
});
