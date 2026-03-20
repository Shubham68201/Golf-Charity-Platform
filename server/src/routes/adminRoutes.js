import express from 'express';
import {
  getAllUsers,
  editUserScores,
  getAllWinners,
  verifyWinner,
  payWinner,
  getAnalytics,
  createCharity,
  editCharity,
  deleteCharity,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';
import { uploadCharityImage } from '../config/cloudinary.js';


const router = express.Router();

// All admin routes require auth + adminOnly
router.use(protect, adminOnly);

// Users
router.get('/users', getAllUsers);
router.put('/users/:id/scores', editUserScores);

// Winners
router.get('/winners', getAllWinners);
router.put('/winners/:id/verify', verifyWinner);
router.put('/winners/:id/pay', payWinner);

// Analytics
router.get('/analytics', getAnalytics);

// Charities (admin CRUD)
router.post('/charities', uploadCharityImage.single('image'), createCharity);
router.put('/charities/:id', uploadCharityImage.single('image'), editCharity);
router.delete('/charities/:id', deleteCharity);

export default router;
