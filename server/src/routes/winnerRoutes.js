import express from 'express';
import { getMyWinnings, uploadWinnerProof } from '../controllers/winnerController.js';
import { protect } from '../middleware/authMiddleware.js';
import { uploadProof } from '../config/cloudinary.js';

const router = express.Router();

router.use(protect);

router.get('/me', getMyWinnings);
router.post('/:id/upload-proof', uploadProof.single('proof'), uploadWinnerProof);

export default router;
