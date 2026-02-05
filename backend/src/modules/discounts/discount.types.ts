import { Decimal } from 'decimal.js';

export enum DiscountType {
    PERCENTAGE = 'PERCENTAGE',
    FIXED_AMOUNT = 'FIXED_AMOUNT'
}

export interface DiscountModel {
    code: string;
    type: DiscountType;
    value: Decimal;
    minOrderAmount: Decimal | null;
    expiresAt: Date | null;
}
