import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// @desc    Add a score (rolling max 5)
// @route   POST /api/scores
export const addScore = asyncHandler(async (req, res) => {
  const { value, date } = req.body;

  // Server-side validation: 1–45
  if (!value || value < 1 || value > 45) {
    res.status(400);
    throw new Error('Score value must be between 1 and 45');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Rolling logic: remove oldest if already at 5
  if (user.scores.length >= 5) {
    user.scores.shift();
  }

  user.scores.push({
    value: parseInt(value),
    date: date ? new Date(date) : new Date(),
  });

  await user.save();

  // Return in reverse chronological order (most recent first)
  res.status(201).json(user.scores.slice().reverse());
});

// @desc    Get user's last 5 scores
// @route   GET /api/scores
export const getScores = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('scores');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(user.scores.slice().reverse());
});

// @desc    Edit a score by subdocument ID
// @route   PUT /api/scores/:id
export const editScore = asyncHandler(async (req, res) => {
  const { value, date } = req.body;

  if (!value || value < 1 || value > 45) {
    res.status(400);
    throw new Error('Score value must be between 1 and 45');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const score = user.scores.id(req.params.id);
  if (!score) {
    res.status(404);
    throw new Error('Score not found');
  }

  score.value = parseInt(value);
  if (date) score.date = new Date(date);

  await user.save();
  res.json(user.scores.slice().reverse());
});
