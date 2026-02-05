import { Decimal } from 'decimal.js';
import { DiscountService } from './discount.service';
import { DiscountType, DiscountModel } from './discount.types';
import { BusinessLogicError } from '../../utils/errors';

describe('DiscountService', () => {
    const baseDiscount: DiscountModel = {
        code: 'TEST',
        type: DiscountType.FIXED_AMOUNT,
        value: new Decimal(10),
        minOrderAmount: null,
        expiresAt: null
    };

    test('calculates fixed amount discount correctly', () => {
        const orderTotal = new Decimal(100);
        const result = DiscountService.validateAndCalculate(orderTotal, {
            ...baseDiscount,
            type: DiscountType.FIXED_AMOUNT,
            value: new Decimal(10)
        });
        expect(result.discountAmount.toFixed(2)).toBe('10.00');
        expect(result.finalPrice.toFixed(2)).toBe('90.00');
    });

    test('calculates percentage discount correctly', () => {
        const orderTotal = new Decimal(200);
        const result = DiscountService.validateAndCalculate(orderTotal, {
            ...baseDiscount,
            type: DiscountType.PERCENTAGE,
            value: new Decimal(10) // 10%
        });
        expect(result.discountAmount.toFixed(2)).toBe('20.00');
        expect(result.finalPrice.toFixed(2)).toBe('180.00');
    });

    test('prevents negative total (caps discount at total)', () => {
        const orderTotal = new Decimal(50);
        const result = DiscountService.validateAndCalculate(orderTotal, {
            ...baseDiscount,
            type: DiscountType.FIXED_AMOUNT,
            value: new Decimal(100)
        });
        expect(result.discountAmount.toFixed(2)).toBe('50.00');
        expect(result.finalPrice.toFixed(2)).toBe('0.00');
    });

    test('throws error if minimum order amount not met', () => {
        const orderTotal = new Decimal(40);
        expect(() => DiscountService.validateAndCalculate(orderTotal, {
            ...baseDiscount,
            minOrderAmount: new Decimal(50)
        })).toThrow(/Minimum order amount/);
    });

    test('throws error if discount expired', () => {
        const orderTotal = new Decimal(100);
        const pastDate = new Date();
        pastDate.setDate(pastDate.getDate() - 1);

        expect(() => DiscountService.validateAndCalculate(orderTotal, {
            ...baseDiscount,
            expiresAt: pastDate
        })).toThrow(/Discount code expired/);
    });
});
