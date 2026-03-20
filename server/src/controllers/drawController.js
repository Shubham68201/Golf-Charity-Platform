import asyncHandler from 'express-async-handler';
import Draw from '../models/Draw.js';
import User from '../models/User.js';
import Winner from '../models/Winner.js';
import { generateRandomDraw, generateAlgorithmicDraw, matchScores } from '../services/drawService.js';
import { calculatePrizePool, splitPrize } from '../services/prizeService.js';
import { sendDrawPublishedEmail, sendWinnerEmail } from '../services/emailService.js';

// @desc    Simulate a draw (no save)
// @route   POST /api/draws/simulate
export const simulateDraw = asyncHandler(async (req, res) => {
  const { type = 'random' } = req.body;
  let numbers;
  if (type === 'algorithmic') {
    numbers = await generateAlgorithmicDraw();
  } else {
    numbers = generateRandomDraw();
  }
  res.json({ numbers, type, simulated: true });
});

// @desc    Run and save a draw
// @route   POST /api/draws/run
export const runDraw = asyncHandler(async (req, res) => {
  const { type = 'random', jackpotCarryover = 0 } = req.body;

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  // Prevent duplicate draw for same month/year
  const existing = await Draw.findOne({ month, year });
  if (existing) {
    res.status(409);
    throw new Error(`A draw for ${month}/${year} already exists`);
  }

  let numbers;
  if (type === 'algorithmic') {
    numbers = await generateAlgorithmicDraw();
  } else {
    numbers = generateRandomDraw();
  }

  const prizePool = await calculatePrizePool(parseFloat(jackpotCarryover));

  const draw = await Draw.create({
    month,
    year,
    numbers,
    type,
    status: 'simulated',
    prizePool,
    jackpotCarryover: parseFloat(jackpotCarryover),
  });

  res.status(201).json(draw);
});

// @desc    Publish a draw and detect winners
// @route   POST /api/draws/publish/:id
export const publishDraw = asyncHandler(async (req, res) => {
  const draw = await Draw.findById(req.params.id);
  if (!draw) {
    res.status(404);
    throw new Error('Draw not found');
  }

  if (draw.status === 'published') {
    res.status(400);
    throw new Error('Draw is already published');
  }

  // Get all active subscribed users with scores
  const activeUsers = await User.find({ 'subscription.status': 'active' });

  if (activeUsers.length === 0) {
    // Publish with no winners, carry jackpot
    draw.status = 'published';
    await draw.save();
    return res.json({ draw, winners: [], message: 'Published with no active participants' });
  }

  // Find all winners (3, 4, 5 match)
  const winnerCandidates = { 5: [], 4: [], 3: [] };
  for (const user of activeUsers) {
    const matched = matchScores(user.scores, draw.numbers);
    if (matched.length >= 3) {
      winnerCandidates[matched.length]?.push({ user, matched });
    }
  }

  const createdWinners = [];

  // Process winners per tier
  for (const [matchCount, candidates] of Object.entries(winnerCandidates)) {
    const count = parseInt(matchCount);
    let poolKey = count === 5 ? 'fiveMatch' : count === 4 ? 'fourMatch' : 'threeMatch';
    const totalPool = draw.prizePool[poolKey] || 0;
    const perWinner = splitPrize(totalPool, candidates.length);

    for (const { user, matched } of candidates) {
      const winner = await Winner.create({
        user: user._id,
        draw: draw._id,
        matchCount: count,
        matchedNumbers: matched,
        prizeAmount: perWinner,
      });
      createdWinners.push(winner);

      // Send winner email
      sendWinnerEmail(user, winner, draw).catch(() => {});
    }
  }

  // Handle jackpot carryover if no 5-match winners
  let nextJackpot = 0;
  if (winnerCandidates[5].length === 0) {
    nextJackpot = draw.prizePool.fiveMatch || 0;
  }

  draw.status = 'published';
  await draw.save();

  // Notify all active users about draw results
  for (const user of activeUsers) {
    sendDrawPublishedEmail(user, draw).catch(() => {});
  }

  res.json({
    draw,
    winners: createdWinners,
    nextJackpotCarryover: nextJackpot,
    message: `Draw published. ${createdWinners.length} winners detected.`,
  });
});

// @desc    Get all published draws
// @route   GET /api/draws
export const getDraws = asyncHandler(async (req, res) => {
  const draws = await Draw.find({ status: 'published' }).sort({ year: -1, month: -1 });
  res.json(draws);
});

// @desc    Get latest published draw
// @route   GET /api/draws/latest
export const getLatestDraw = asyncHandler(async (req, res) => {
  const draw = await Draw.findOne({ status: 'published' }).sort({ year: -1, month: -1 });
  if (!draw) return res.json(null);
  res.json(draw);
});

// @desc    Get all draws (admin)
// @route   GET /api/draws/all
export const getAllDraws = asyncHandler(async (req, res) => {
  const draws = await Draw.find().sort({ year: -1, month: -1 });
  res.json(draws);
});
