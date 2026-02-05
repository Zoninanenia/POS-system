import { Router } from 'express';
import { ProductController } from './product.controller';

const router = Router();

router.post('/', ProductController.create);
router.get('/', ProductController.list);
router.get('/:id', ProductController.getOne);
router.patch('/:id', ProductController.update);
router.delete('/:id', ProductController.delete);

export default router;
