import { Router } from 'express';
import { OrderController } from './order.controller';

const router = Router();

router.post('/', OrderController.create);
router.get('/', OrderController.list);
router.get('/:id', OrderController.getOne);
router.patch('/:id/status', OrderController.updateStatus);

export default router;
