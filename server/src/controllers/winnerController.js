import asyncHandler from 'express-async-handler';
import Winner from '../models/Winner.js';
import User from '../models/User.js';
import { uploadProof } from '../config/cloudinary.js';

// @desc    Get current user's winnings
// @route   GET /api/winners/me
export const getMyWinnings = asyncHandler(async (req, res) => {
  const winners = await Winner.find({ user: req.user.id })
    .populate('draw', 'month year numbers')
    .sort({ createdAt: -1 });
  res.json(winners);
});

// @desc    Upload proof image for a winner entry
// @route   POST /api/winners/:id/upload-proof
export const uploadWinnerProof = asyncHandler(async (req, res) => {
  const winner = await Winner.findById(req.params.id);

  if (!winner) {
    res.status(404);
    throw new Error('Winner entry not found');
  }

  if (winner.user.toString() !== req.user.id) {
    res.status(403);
    throw new Error('Not authorized to upload proof for this entry');
  }

  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  winner.proofImageUrl = req.file.path;
  await winner.save();

  res.json({ message: 'Proof uploaded successfully', proofImageUrl: winner.proofImageUrl });
});
