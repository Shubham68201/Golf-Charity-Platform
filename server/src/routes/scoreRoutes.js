import express from 'express';
import { addScore, getScores, editScore } from '../controllers/scoreController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireSubscription } from '../middleware/subscriptionMiddleware.js';

const router = express.Router();

router.use(protect, requireSubscription);

router.post('/', addScore);
router.get('/', getScores);
router.put('/:id', editScore);

export default router;
