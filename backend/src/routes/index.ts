import { Router } from 'express';
import orderRoutes from '../modules/orders/order.routes';
import reportRoutes from '../modules/reports/report.routes';
import productRoutes from '../modules/products/product.routes';

const router = Router();

router.use('/orders', orderRoutes);
router.use('/reports', reportRoutes);
router.use('/products', productRoutes);

export default router;
