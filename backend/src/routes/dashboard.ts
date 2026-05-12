import { Router } from 'express';
import { getMetrics, getRecentActivity } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/metrics', authenticate, getMetrics);
router.get('/activity', authenticate, getRecentActivity);

export default router;
