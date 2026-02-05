import { Decimal } from 'decimal.js';
import { BusinessLogicError } from '../../utils/errors';
import { DiscountModel, DiscountType } from './discount.types';

export class DiscountService {

    static validateAndCalculate(
        orderTotal: Decimal,
        discount: DiscountModel
    ): { discountAmount: Decimal, finalPrice: Decimal } {

        // 1. Check Expiry
        if (discount.expiresAt && new Date() > discount.expiresAt) {
            throw new BusinessLogicError('Discount code expired', 'DISCOUNT_EXPIRED');
        }

        // 2. Check Min Amount
        if (discount.minOrderAmount && orderTotal.lt(discount.minOrderAmount)) {
            throw new BusinessLogicError(`Minimum order amount ${discount.minOrderAmount} required`, 'DISCOUNT_MIN_AMOUNT');
        }

        let discountAmount = new Decimal(0);

        if (discount.type === DiscountType.PERCENTAGE) {
            discountAmount = orderTotal.times(discount.value).dividedBy(100);
        } else if (discount.type === DiscountType.FIXED_AMOUNT) {
            discountAmount = discount.value;
        }

        // 3. Prevent negative total or discount > total ?
        // Requirement says: "Calculate to total not negative"
        // Usually means final price >= 0. Discount cap at total.
        if (discountAmount.gt(orderTotal)) {
            discountAmount = orderTotal;
        }

        const finalPrice = orderTotal.minus(discountAmount);

        return {
            discountAmount: discountAmount.toDecimalPlaces(2),
            finalPrice: finalPrice.toDecimalPlaces(2)
        };
    }
}
