import { Decimal } from 'decimal.js';
import { OrderService } from './order.service';
import { OrderStatus } from '@prisma/client';
import { BusinessLogicError, NotFoundError } from '../../utils/errors';
import { prisma } from '../../utils/prisma';

jest.mock('../../utils/prisma', () => {
    const mockOrder = {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn()
    };
    const mockDiscount = {
        findUnique: jest.fn()
    };

    return {
        prisma: {
            order: mockOrder,
            discount: mockDiscount,
            $transaction: jest.fn((cb) => cb({
                order: mockOrder,
                discount: mockDiscount
            }))
        }
    };
});

describe('OrderService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createOrder', () => {
        it('should calculate total correctly without discount', async () => {
            (prisma.order.create as jest.Mock).mockResolvedValue({ id: '1', total: new Decimal(200) });

            const input = {
                items: [
                    { productName: 'A', quantity: 2, price: 100 }
                ]
            };

            await OrderService.createOrder(input);

            // Verify logic passed to create
            const createCall = (prisma.order.create as jest.Mock).mock.calls[0][0];
            expect(createCall.data.total.toString()).toBe('200');
            expect(createCall.data.discountAmount.toString()).toBe('0');
            expect(createCall.data.finalPrice.toString()).toBe('200');
        });

        it('should apply discount correctly', async () => {
            // Mock discount finding
            (prisma.discount.findUnique as jest.Mock).mockResolvedValue({
                code: 'SAVE10',
                type: 'FIXED_AMOUNT',
                value: new Decimal(10),
                minOrderAmount: null,
                expiresAt: null
            });
            (prisma.order.create as jest.Mock).mockResolvedValue({ id: '1' });

            const input = {
                items: [{ productName: 'A', quantity: 1, price: 100 }],
                discountCode: 'SAVE10'
            };

            await OrderService.createOrder(input);

            const createCall = (prisma.order.create as jest.Mock).mock.calls[0][0];
            expect(createCall.data.total.toString()).toBe('100');
            expect(createCall.data.discountAmount.toString()).toBe('10'); // From service logic
            expect(createCall.data.finalPrice.toString()).toBe('90');
        });
    });

    describe('updateStatus', () => {
        it('should allow valid state transition', async () => {
            (prisma.order.findUnique as jest.Mock).mockResolvedValue({
                id: '1',
                status: 'PENDING'
            });
            (prisma.order.update as jest.Mock).mockResolvedValue({ id: '1', status: 'CONFIRMED' });

            await OrderService.updateStatus('1', 'CONFIRMED');

            expect(prisma.order.update).toHaveBeenCalled();
        });

        it('should throw error for invalid state transition', async () => {
            (prisma.order.findUnique as jest.Mock).mockResolvedValue({
                id: '1',
                status: 'PENDING'
            });

            // PENDING -> COMPLETED is invalid
            await expect(OrderService.updateStatus('1', 'COMPLETED'))
                .rejects.toThrow(/Invalid status transition/);
        });
    });
});
