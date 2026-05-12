import { Router } from 'express';
import {
  listPolicies,
  getPolicy,
  createPolicy,
  updatePolicy,
  archivePolicy,
  getPolicyVersions,
} from '../controllers/policyController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticate, listPolicies);
router.get('/:id', authenticate, getPolicy);
router.post('/', authenticate, authorize('admin'), createPolicy);
router.put('/:id', authenticate, authorize('admin'), updatePolicy);
router.delete('/:id', authenticate, authorize('admin'), archivePolicy);
router.get('/:id/versions', authenticate, getPolicyVersions);

export default router;
