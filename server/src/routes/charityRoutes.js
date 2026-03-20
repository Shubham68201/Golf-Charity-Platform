import express from 'express';
import {
  getAllCharities,
  getCharity,
  selectCharity,
  unselectCharity,
  updateCharityPercentage,
} from '../controllers/charityController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireSubscription } from '../middleware/subscriptionMiddleware.js';

const router = express.Router();

// Public
router.get('/', getAllCharities);
router.get('/:id', getCharity);

// Auth + Subscription required
router.post('/select', protect, requireSubscription, selectCharity);
router.delete('/select', protect, requireSubscription, unselectCharity);
router.put('/percentage', protect, requireSubscription, updateCharityPercentage);

export default router;