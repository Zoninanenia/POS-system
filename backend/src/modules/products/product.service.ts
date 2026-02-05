import { Decimal } from 'decimal.js';
import { prisma } from '../../utils/prisma';
import { NotFoundError } from '../../utils/errors';

export class ProductService {

    static async createProduct(data: { name: string; price: number; isAvailable?: boolean }) {
        const product = await prisma.product.create({
            data: {
                name: data.name,
                price: new Decimal(data.price),
                isAvailable: data.isAvailable ?? true
            }
        });
        return product;
    }

    static async getProducts(isAvailable?: boolean) {
        const where: any = {};
        if (isAvailable !== undefined) {
            where.isAvailable = isAvailable;
        }

        const products = await prisma.product.findMany({
            where,
            orderBy: { name: 'asc' }
        });
        return products;
    }

    static async getProductById(id: string) {
        const product = await prisma.product.findUnique({
            where: { id }
        });

        if (!product) {
            throw new NotFoundError('Product not found');
        }

        return product;
    }

    static async updateProduct(id: string, data: { name?: string; price?: number; isAvailable?: boolean }) {
        const updateData: any = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.price !== undefined) updateData.price = new Decimal(data.price);
        if (data.isAvailable !== undefined) updateData.isAvailable = data.isAvailable;

        const product = await prisma.product.update({
            where: { id },
            data: updateData
        });

        return product;
    }

    static async deleteProduct(id: string) {
        await prisma.product.delete({
            where: { id }
        });
    }
}
