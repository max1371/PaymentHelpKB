import { Router } from 'express';
import { listCategories, getCategoryDetail } from '../controllers/categoryController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listCategories);
router.get('/:id', authenticate, getCategoryDetail);

export default router;
