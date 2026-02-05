import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { createProductSchema, updateProductSchema, productQuerySchema } from './product.schema';

export class ProductController {

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const data = createProductSchema.parse(req.body);
            const product = await ProductService.createProduct(data);
            res.status(201).json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    static async list(req: Request, res: Response, next: NextFunction) {
        try {
            const { isAvailable } = productQuerySchema.parse(req.query);
            const products = await ProductService.getProducts(
                isAvailable === 'true' ? true : isAvailable === 'false' ? false : undefined
            );
            res.json({ success: true, data: products });
        } catch (error) {
            next(error);
        }
    }

    static async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const product = await ProductService.getProductById(req.params.id as string);
            res.json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const data = updateProductSchema.parse(req.body);
            const product = await ProductService.updateProduct(req.params.id as string, data);
            res.json({ success: true, data: product });
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            await ProductService.deleteProduct(req.params.id as string);
            res.json({ success: true, message: 'Product deleted' });
        } catch (error) {
            next(error);
        }
    }
}
