/// <reference types="node" />
import { PrismaClient } from '@prisma/client';
import { Decimal } from 'decimal.js';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Example products
    const products = [
        { name: 'Somtam', price: new Decimal('40.00'), isAvailable: true },
        { name: 'Avocado', price: new Decimal('45.00'), isAvailable: true },
        { name: 'Intern - Lineman', price: new Decimal('300.00'), isAvailable: true },
        { name: 'You have been accepted', price: new Decimal('9999.09'), isAvailable: true },
        { name: 'Green Tea', price: new Decimal('40.00'), isAvailable: true },
        { name: 'Coconut', price: new Decimal('20.00'), isAvailable: true },
        { name: 'Egg', price: new Decimal('10.00'), isAvailable: true },
    ];

    for (const product of products) {
        await prisma.product.create({ data: product });
    }

    // Example discounts
    const discounts = [
        {
            code: 'SAVE10',
            type: 'FIXED_AMOUNT',
            value: new Decimal('10'),
            minOrderAmount: new Decimal('100')
        },
        {
            code: 'WELCOME20',
            type: 'FIXED_AMOUNT',
            value: new Decimal('20'),
            minOrderAmount: new Decimal('0')
        },
        {
            code: 'COFFEE5',
            type: 'PERCENTAGE',
            value: new Decimal('5'),
            minOrderAmount: new Decimal('100')
        },
        {
            code: 'BIGSPENDER',
            type: 'PERCENTAGE',
            value: new Decimal('20'),
            minOrderAmount: new Decimal('500')
        },
        {
            code: 'EXPIRED',
            type: 'FIXED_AMOUNT',
            value: new Decimal('50'),
            minOrderAmount: new Decimal('0'),
            expiresAt: new Date('2023-01-01') // Expired
        }
    ];

    for (const discount of discounts) {
        await prisma.discount.upsert({
            where: { code: discount.code },
            update: {},
            create: {
                ...discount,
                type: discount.type as any // Cast to match enum
            }
        });
    }

    console.log('✓ Seeded products and discounts');
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
