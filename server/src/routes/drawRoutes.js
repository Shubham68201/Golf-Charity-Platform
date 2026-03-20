import express from 'express';
import {
  getDraws,
  getLatestDraw,
  getAllDraws,
  simulateDraw,
  runDraw,
  publishDraw,
} from '../controllers/drawController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Public
router.get('/', getDraws);
router.get('/latest', getLatestDraw);

// Admin only
router.get('/all', protect, adminOnly, getAllDraws);
router.post('/simulate', protect, adminOnly, simulateDraw);
router.post('/run', protect, adminOnly, runDraw);
router.post('/publish/:id', protect, adminOnly, publishDraw);

export default router;
