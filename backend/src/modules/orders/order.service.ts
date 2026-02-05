import { PrismaClient, Order, OrderStatus, Prisma } from '@prisma/client';
import { Decimal } from 'decimal.js';
import { CreateOrderInput } from './order.schema';
import { AppError, NotFoundError, BusinessLogicError } from '../../utils/errors';
import { DiscountService } from '../discounts/discount.service';
import { prisma } from '../../utils/prisma';

export class OrderService {

    static async createOrder(input: CreateOrderInput) {
        return await prisma.$transaction(async (tx) => {
            // 1. Calculate Items Total
            let total = new Decimal(0);
            const itemsData = input.items.map(item => {
                const price = new Decimal(item.price);
                const itemTotal = price.times(item.quantity);
                total = total.plus(itemTotal);
                return {
                    productName: item.productName,
                    quantity: item.quantity,
                    price: price
                };
            });

            let discountAmount = new Decimal(0);
            let finalPrice = total;
            let usedDiscountCode = null;

            // 2. Apply Discount if exists
            if (input.discountCode) {
                const discount = await tx.discount.findUnique({
                    where: { code: input.discountCode }
                });

                if (!discount) {
                    throw new NotFoundError(`Discount code ${input.discountCode}`);
                }

                const calculation = DiscountService.validateAndCalculate(total, discount as any);
                discountAmount = calculation.discountAmount;
                finalPrice = calculation.finalPrice;
                usedDiscountCode = discount.code;
            }

            // 3. Create Order
            const order = await tx.order.create({
                data: {
                    total: total,
                    discountAmount: discountAmount,
                    finalPrice: finalPrice,
                    status: OrderStatus.PENDING,
                    discountCode: usedDiscountCode,
                    items: {
                        create: itemsData
                    },
                    logs: {
                        create: {
                            action: 'CREATED',
                            details: {
                                itemCount: itemsData.length,
                                initialTotal: total.toString(),
                                appliedDiscount: usedDiscountCode
                            }
                        }
                    }
                },
                include: {
                    items: true
                }
            });

            return order;
        });
    }

    static async updateStatus(orderId: string, newStatus: OrderStatus) {
        return await prisma.$transaction(async (tx) => {
            const order = await tx.order.findUnique({
                where: { id: orderId }
            });

            if (!order) throw new NotFoundError('Order');

            this.validateStateTransition(order.status, newStatus);

            const updatedOrder = await tx.order.update({
                where: { id: orderId },
                data: {
                    status: newStatus,
                    logs: {
                        create: {
                            action: 'STATUS_CHANGE',
                            details: { from: order.status, to: newStatus }
                        }
                    }
                },
                include: { items: true, logs: true }
            });

            return updatedOrder;
        });
    }

    private static validateStateTransition(current: OrderStatus, next: OrderStatus) {
        // Defines valid next states
        const validTransitions: Record<OrderStatus, OrderStatus[]> = {
            [OrderStatus.PENDING]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
            [OrderStatus.CONFIRMED]: [OrderStatus.PREPARING, OrderStatus.CANCELLED],
            [OrderStatus.PREPARING]: [OrderStatus.READY, OrderStatus.CANCELLED],
            [OrderStatus.READY]: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
            [OrderStatus.COMPLETED]: [], // Terminal state
            [OrderStatus.CANCELLED]: []  // Terminal state
        };

        if (!validTransitions[current].includes(next)) {
            throw new BusinessLogicError(
                `Invalid status transition from ${current} to ${next}`,
                'INVALID_STATE_TRANSITION'
            );
        }
    }

    static async getOrders(params: { page: number; limit: number; status?: OrderStatus; startDate?: Date; endDate?: Date }) {
        const { page, limit, status, startDate, endDate } = params;
        const skip = (page - 1) * limit;

        const where: Prisma.OrderWhereInput = {};
        if (status) where.status = status;
        if (startDate || endDate) {
            where.createdAt = {};
            if (startDate) where.createdAt.gte = startDate;
            if (endDate) where.createdAt.lte = endDate;
        }

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: { items: true }
            }),
            prisma.order.count({ where })
        ]);

        return {
            data: orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    static async getOrderById(id: string) {
        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                items: true,
                logs: {
                    orderBy: { timestamp: 'desc' }
                },
                discount: true
            }
        });

        if (!order) throw new NotFoundError('Order');
        return order;
    }
}
