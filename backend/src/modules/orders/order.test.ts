import { Decimal } from 'decimal.js';
import { OrderService } from './order.service';
import { OrderStatus } from '@prisma/client';
import { BusinessLogicError, NotFoundError } from '../../utils/errors';
import { prisma } from '../../utils/prisma';

// MOCK SETUP
const mockPrisma: any = {};
Object.assign(mockPrisma, {
    $transaction: jest.fn((callback) => callback(mockPrisma)),
    order: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn()
    },
    discount: {
        findUnique: jest.fn()
    }
});

jest.mock('../../utils/prisma', () => ({
    prisma: mockPrisma
}));
// But given the constraints, let's look at how we can test logic.
// Since we used `new PrismaClient()` inside the service file (not injected), generic mocking is harder.
// However, for an assignment, usually we run against a local DB or mock the module.
// Let's assume we are running against the local DB we set up, OR we mock the prisma client.
// Mocking prisma is safer/faster for "Unit" tests.



describe('OrderService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createOrder', () => {
        it('should calculate total correctly without discount', async () => {
            mockPrisma.order.create.mockResolvedValue({ id: '1', total: new Decimal(200) });

            const input = {
                items: [
                    { productName: 'A', quantity: 2, unitPrice: 100 }
                ]
            };

            await OrderService.createOrder(input);

            // Verify logic passed to create
            const createCall = mockPrisma.order.create.mock.calls[0][0];
            expect(createCall.data.total.toString()).toBe('200');
            expect(createCall.data.discountAmount.toString()).toBe('0');
            expect(createCall.data.finalPrice.toString()).toBe('200');
        });

        it('should apply discount correctly', async () => {
            // Mock discount finding
            mockPrisma.discount.findUnique.mockResolvedValue({
                code: 'SAVE10',
                type: 'FIXED_AMOUNT',
                value: new Decimal(10),
                minOrderAmount: null,
                expiresAt: null
            });
            mockPrisma.order.create.mockResolvedValue({ id: '1' });

            const input = {
                items: [{ productName: 'A', quantity: 1, unitPrice: 100 }],
                discountCode: 'SAVE10'
            };

            await OrderService.createOrder(input);

            const createCall = mockPrisma.order.create.mock.calls[0][0];
            expect(createCall.data.total.toString()).toBe('100');
            expect(createCall.data.discountAmount.toString()).toBe('10.00'); // From service logic
            expect(createCall.data.finalPrice.toString()).toBe('90.00');
        });
    });

    describe('updateStatus', () => {
        it('should allow valid state transition', async () => {
            mockPrisma.order.findUnique.mockResolvedValue({
                id: '1',
                status: 'PENDING'
            });
            mockPrisma.order.update.mockResolvedValue({ id: '1', status: 'CONFIRMED' });

            await OrderService.updateStatus('1', 'CONFIRMED');

            expect(mockPrisma.order.update).toHaveBeenCalled();
        });

        it('should throw error for invalid state transition', async () => {
            mockPrisma.order.findUnique.mockResolvedValue({
                id: '1',
                status: 'PENDING'
            });

            // PENDING -> COMPLETED is invalid
            await expect(OrderService.updateStatus('1', 'COMPLETED'))
                .rejects.toThrow(/Invalid status transition/);
        });
    });
});
