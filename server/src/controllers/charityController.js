import asyncHandler from 'express-async-handler';
import Charity from '../models/Charity.js';
import User from '../models/User.js';

// @desc    Get all charities
// @route   GET /api/charities
export const getAllCharities = asyncHandler(async (req, res) => {
  const charities = await Charity.find().sort({ isFeatured: -1, createdAt: -1 });
  res.json(charities);
});

// @desc    Get single charity
// @route   GET /api/charities/:id
export const getCharity = asyncHandler(async (req, res) => {
  const charity = await Charity.findById(req.params.id);
  if (!charity) {
    res.status(404);
    throw new Error('Charity not found');
  }
  res.json(charity);
});

// @desc    Select a charity for user
// @route   POST /api/charities/select
export const selectCharity = asyncHandler(async (req, res) => {
  const { charityId } = req.body;
  if (!charityId) {
    res.status(400);
    throw new Error('Charity ID is required');
  }

  const charity = await Charity.findById(charityId);
  if (!charity) {
    res.status(404);
    throw new Error('Charity not found');
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { charity: charityId },
    { new: true }
  ).populate('charity');

  res.json({ message: 'Charity selected', charity: user.charity });
});

// @desc    Unselect charity for user (revert to featured pool)
// @route   DELETE /api/charities/select
export const unselectCharity = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user.id, { charity: null });
  res.json({ message: 'Charity unselected' });
});

// @desc    Update charity percentage
// @route   PUT /api/charities/percentage
export const updateCharityPercentage = asyncHandler(async (req, res) => {
  const { percentage } = req.body;
  const pct = parseFloat(percentage);

  if (isNaN(pct) || pct < 10 || pct > 100) {
    res.status(400);
    throw new Error('Charity percentage must be between 10 and 100');
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { charityPercentage: pct },
    { new: true }
  ).select('charityPercentage');

  res.json({ charityPercentage: user.charityPercentage });
});