import { Router } from 'express';
import {
  listMerchants,
  getMerchant,
  createMerchant,
  updateMerchant,
  reviewMerchantPolicy,
  deleteMerchant,
} from '../controllers/merchantController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listMerchants);
router.get('/:id', authenticate, getMerchant);
router.post('/', authenticate, authorize('admin', 'sales'), createMerchant);
router.put('/:id', authenticate, authorize('admin', 'sales'), updateMerchant);
router.put('/:id/policies/:policyId', authenticate, authorize('admin', 'compliance'), reviewMerchantPolicy);
router.delete('/:id', authenticate, authorize('admin'), deleteMerchant);

export default router;
