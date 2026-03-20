import User from '../models/User.js';

// Random Draw: pick 5 unique numbers from 1-45
export const generateRandomDraw = () => {
  const numbers = [];
  while (numbers.length < 5) {
    const n = Math.floor(Math.random() * 45) + 1;
    if (!numbers.includes(n)) numbers.push(n);
  }
  return numbers.sort((a, b) => a - b);
};

// Algorithmic Draw: inverted frequency weighting
// Numbers that appear MORE in user scores are LESS likely to be drawn
export const generateAlgorithmicDraw = async () => {
  const users = await User.find({ 'subscription.status': 'active' });

  if (users.length === 0) {
    // Fall back to random if no active users
    return generateRandomDraw();
  }

  const freq = {};
  users.forEach((u) => {
    u.scores.forEach((s) => {
      freq[s.value] = (freq[s.value] || 0) + 1;
    });
  });

  // Inverted weight: score appearing 0 times → weight 10, appearing 5+ times → weight ~5
  const pool = [];
  for (let i = 1; i <= 45; i++) {
    const weight = Math.max(1, 10 - (freq[i] || 0));
    for (let j = 0; j < weight; j++) pool.push(i);
  }

  const result = [];
  while (result.length < 5) {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!result.includes(pick)) result.push(pick);
  }

  return result.sort((a, b) => a - b);
};

// Match user's scores against draw numbers, return matched values
export const matchScores = (userScores, drawNumbers) => {
  const scores = userScores.map((s) => s.value);
  return drawNumbers.filter((n) => scores.includes(n));
};
