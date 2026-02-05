import { PrismaClient, Prisma } from '@prisma/client';
import { Decimal } from 'decimal.js';
import { prisma } from '../../utils/prisma';

export class ReportService {

    static async getSalesSummary(startDate?: Date, endDate?: Date) {
        const whereCondition: any = {
            status: 'COMPLETED' // Only count completed orders
        };

        if (startDate || endDate) {
            whereCondition.createdAt = {};
            if (startDate) whereCondition.createdAt.gte = startDate;
            if (endDate) whereCondition.createdAt.lte = endDate;
        }

        // Aggregations
        const aggregations = await prisma.order.aggregate({
            where: whereCondition,
            _sum: {
                total: true, // Gross Sales
                discountAmount: true,
                finalPrice: true // Net Revenue
            },
            _count: {
                id: true
            }
        });

        const totalOrders = aggregations._count.id;
        const totalRevenue = new Decimal(aggregations._sum.finalPrice || 0);
        const totalDiscounts = new Decimal(aggregations._sum.discountAmount || 0);
        const averageOrderValue = totalOrders > 0
            ? totalRevenue.dividedBy(totalOrders).toDecimalPlaces(2)
            : new Decimal(0);

        return {
            totalRevenue,
            totalOrders,
            averageOrderValue,
            totalDiscounts
        };
    }

    static async getPopularItems(startDate?: Date, endDate?: Date, limit: number = 5) {
        // This is complex in Prisma without raw query or grouping on relations.
        // We want to group OrderItem by productName.
        // We only want items from COMPLETED orders.

        // Approach 1: GroupBy on OrderItem (but we need to filter by Order.status)
        // Prisma doesn't support deep filtering in groupBy easily.
        // Let's use clean separate queries or raw query for performance. 
        // For MVP/Intern assignment, correct logic is key.

        // Let's try finding all completed order IDs first (might be heavy if many orders, but okay for MVP)
        // Or better: use raw query for "Analytical" queries.

        const orders = await prisma.order.findMany({
            where: {
                status: 'COMPLETED',
                createdAt: {
                    gte: startDate,
                    lte: endDate
                }
            },
            select: { id: true }
        });

        const orderIds = orders.map(o => o.id);

        if (orderIds.length === 0) return [];

        const itemStats = await prisma.orderItem.groupBy({
            by: ['productName'],
            where: {
                orderId: { in: orderIds }
            },
            _sum: {
                quantity: true,
                price: true // This is unit price, not total. 
                // Ideally OrderItem should have 'total' field or we calculate.
                // Wait, Schema: OrderItem has `price` (unit price). 
                // We can't sum unit prices to get revenue.
            },
            orderBy: {
                _sum: {
                    quantity: 'desc'
                }
            },
            take: limit
        });

        // To get total revenue per item, we might need a different approach 
        // because groupBy _sum works on fields.
        // If we want revenue, we need sum(quantity * price).
        // Prisma _sum doesn't support expressions.
        // We will calculate revenue manually or use raw query.
        // Let's stick to quantity for "Popularity" as requested in prompt "Top selling items".
        // Prompt asks for: productName, totalQuantity, totalRevenue.

        // Let's use Raw Query for correctness and efficiency.
        /*
          SELECT 
            "productName", 
            SUM("quantity") as "totalQuantity", 
            SUM("quantity" * "price") as "totalRevenue"
          FROM "OrderItem" oi
          JOIN "Order" o ON oi."orderId" = o.id
          WHERE o.status = 'COMPLETED'
          GROUP BY "productName"
          ORDER BY "totalQuantity" DESC
          LIMIT X
        */

        // Note: Table names in Prisma default to Model name usually, but check map.
        // Prisma naming: "Order", "OrderItem"

        const result = await prisma.$queryRaw`
        SELECT 
            oi."productName", 
            CAST(SUM(oi."quantity") AS INTEGER) as "totalQuantity", 
            SUM(oi."quantity" * oi."price") as "totalRevenue"
        FROM "OrderItem" oi
        JOIN "Order" o ON oi."orderId" = o.id
        WHERE o."status" = 'COMPLETED'
        ${startDate ? Prisma.sql`AND o."createdAt" >= ${startDate}` : Prisma.empty}
        ${endDate ? Prisma.sql`AND o."createdAt" <= ${endDate}` : Prisma.empty}
        GROUP BY oi."productName"
        ORDER BY "totalQuantity" DESC
        LIMIT ${limit}
     `;

        // Helper to serialize BigInt/Decimal from raw query
        return (result as any[]).map(row => ({
            productName: row.productName,
            totalQuantity: Number(row.totalQuantity),
            totalRevenue: new Decimal(row.totalRevenue || 0)
        }));
    }

    static async getDiscountUsage(startDate?: Date, endDate?: Date) {
        // Similar aggregation
        const whereCondition: any = {
            discountCode: { not: null },
            status: 'COMPLETED'
        };

        if (startDate || endDate) {
            whereCondition.createdAt = {};
            if (startDate) whereCondition.createdAt.gte = startDate;
            if (endDate) whereCondition.createdAt.lte = endDate;
        }

        const usage = await prisma.order.groupBy({
            by: ['discountCode'],
            where: whereCondition,
            _count: {
                discountCode: true
            },
            _sum: {
                discountAmount: true
            }
        });

        return usage.map(u => ({
            discountCode: u.discountCode,
            usageCount: u._count.discountCode,
            totalDiscountAmount: new Decimal(u._sum.discountAmount || 0)
        }));
    }

    static async getDailyRevenue(startDate?: Date, endDate?: Date) {
        // Revenue grouped by day - required by assignment
        // Using raw SQL for date truncation and grouping
        const result = await prisma.$queryRaw`
            SELECT 
                DATE(o."createdAt") as "date",
                CAST(COUNT(o.id) AS INTEGER) as "orderCount",
                SUM(o."finalPrice") as "revenue"
            FROM "Order" o
            WHERE o."status" = 'COMPLETED'
            ${startDate ? Prisma.sql`AND o."createdAt" >= ${startDate}` : Prisma.empty}
            ${endDate ? Prisma.sql`AND o."createdAt" <= ${endDate}` : Prisma.empty}
            GROUP BY DATE(o."createdAt")
            ORDER BY "date" DESC
        `;

        return (result as any[]).map(row => ({
            date: row.date,
            orderCount: Number(row.orderCount),
            revenue: new Decimal(row.revenue || 0)
        }));
    }
}
