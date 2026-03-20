import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Winner from '../models/Winner.js';
import Draw from '../models/Draw.js';
import Charity from '../models/Charity.js';
import { sendProofApprovedEmail, sendProofRejectedEmail } from '../services/emailService.js';

// ========== USER MANAGEMENT ==========

// @desc    Get all users
// @route   GET /api/admin/users
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .populate('charity', 'name')
    .select('-password')
    .sort({ createdAt: -1 });
  res.json(users);
});

// @desc    Edit user scores (admin override)
// @route   PUT /api/admin/users/:id/scores
export const editUserScores = asyncHandler(async (req, res) => {
  const { scores } = req.body;
  if (!Array.isArray(scores)) {
    res.status(400);
    throw new Error('Scores must be an array');
  }

  // Validate all score values
  for (const s of scores) {
    if (s.value < 1 || s.value > 45) {
      res.status(400);
      throw new Error('All score values must be between 1 and 45');
    }
  }

  // Cap at 5
  const trimmed = scores.slice(-5);
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { scores: trimmed },
    { new: true }
  ).select('scores name email');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json(user);
});

// ========== WINNER MANAGEMENT ==========

// @desc    Get all winners
// @route   GET /api/admin/winners
export const getAllWinners = asyncHandler(async (req, res) => {
  const winners = await Winner.find()
    .populate('user', 'name email')
    .populate('draw', 'month year numbers')
    .sort({ createdAt: -1 });
  res.json(winners);
});

// @desc    Verify or reject a winner
// @route   PUT /api/admin/winners/:id/verify
export const verifyWinner = asyncHandler(async (req, res) => {
  const { status } = req.body; // 'verified' or 'rejected'
  if (!['verified', 'rejected'].includes(status)) {
    res.status(400);
    throw new Error('Status must be verified or rejected');
  }

  const winner = await Winner.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  ).populate('user', 'name email');

  if (!winner) {
    res.status(404);
    throw new Error('Winner not found');
  }

  // Send appropriate email
  if (status === 'verified') {
    sendProofApprovedEmail(winner.user, winner).catch(() => {});
  } else {
    sendProofRejectedEmail(winner.user).catch(() => {});
  }

  res.json(winner);
});

// @desc    Mark winner as paid
// @route   PUT /api/admin/winners/:id/pay
export const payWinner = asyncHandler(async (req, res) => {
  const winner = await Winner.findByIdAndUpdate(
    req.params.id,
    { status: 'paid' },
    { new: true }
  ).populate('user', 'name email');

  if (!winner) {
    res.status(404);
    throw new Error('Winner not found');
  }
  res.json(winner);
});

// ========== ANALYTICS ==========

// @desc    Get platform analytics
// @route   GET /api/admin/analytics
export const getAnalytics = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments();
  const activeSubscribers = await User.countDocuments({ 'subscription.status': 'active' });
  const monthlySubscribers = await User.countDocuments({
    'subscription.status': 'active',
    'subscription.plan': 'monthly',
  });
  const yearlySubscribers = await User.countDocuments({
    'subscription.status': 'active',
    'subscription.plan': 'yearly',
  });

  const totalDraws = await Draw.countDocuments({ status: 'published' });
  const totalWinners = await Winner.countDocuments();

  // Total prize distributed (paid + verified)
  const prizeAgg = await Winner.aggregate([
    { $match: { status: { $in: ['verified', 'paid'] } } },
    { $group: { _id: null, total: { $sum: '$prizeAmount' } } },
  ]);
  const totalPrizePaid = prizeAgg[0]?.total || 0;

  // Revenue = active subscriptions fee total (estimate)
  const FEES = { monthly: 999, yearly: 9999 };
  const activeUsers = await User.find({ 'subscription.status': 'active' }).select('subscription.plan');
  const totalRevenue = activeUsers.reduce((sum, u) => sum + (FEES[u.subscription.plan] || 0), 0);

  // Charity contribution (10% default per user per plan)
  const charityAgg = await User.aggregate([
    { $match: { 'subscription.status': 'active' } },
    {
      $project: {
        contribution: {
          $multiply: [
            { $cond: [{ $eq: ['$subscription.plan', 'yearly'] }, 9999, 999] },
            { $divide: ['$charityPercentage', 100] },
          ],
        },
      },
    },
    { $group: { _id: null, total: { $sum: '$contribution' } } },
  ]);
  const totalCharityContribution = charityAgg[0]?.total || 0;

  // User registration trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const userTrend = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Draw prize pool trend
  const drawTrend = await Draw.find({ status: 'published' })
    .sort({ year: -1, month: -1 })
    .limit(6)
    .select('month year prizePool');

  res.json({
    totalUsers,
    activeSubscribers,
    monthlySubscribers,
    yearlySubscribers,
    totalDraws,
    totalWinners,
    totalPrizePaid,
    totalRevenue,
    totalCharityContribution,
    userTrend,
    drawTrend,
  });
});

// ========== CHARITY CRUD (Admin) ==========

// @desc    Create charity
// @route   POST /api/admin/charities
export const createCharity = asyncHandler(async (req, res) => {
  const { name, description, website, isFeatured } = req.body;
  if (!name || !description) {
    res.status(400);
    throw new Error('Name and description are required');
  }

  const charity = await Charity.create({
    name,
    description,
    website: website || '',
    isFeatured: isFeatured === 'true' || isFeatured === true,
    imageUrl: req.file ? req.file.path : '',
  });

  res.status(201).json(charity);
});

// @desc    Edit charity
// @route   PUT /api/admin/charities/:id
export const editCharity = asyncHandler(async (req, res) => {
  const { name, description, website, isFeatured } = req.body;
  const updates = { name, description, website };
  if (isFeatured !== undefined) updates.isFeatured = isFeatured === 'true' || isFeatured === true;
  if (req.file) updates.imageUrl = req.file.path;

  const charity = await Charity.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!charity) {
    res.status(404);
    throw new Error('Charity not found');
  }
  res.json(charity);
});

// @desc    Delete charity
// @route   DELETE /api/admin/charities/:id
export const deleteCharity = asyncHandler(async (req, res) => {
  const charity = await Charity.findByIdAndDelete(req.params.id);
  if (!charity) {
    res.status(404);
    throw new Error('Charity not found');
  }
  res.json({ message: 'Charity deleted' });
});
