import User from '../models/User.js';

const SUBSCRIPTION_FEE = { monthly: 999, yearly: 9999 };

// Calculate the prize pool for the current draw
export const calculatePrizePool = async (jackpotCarryover = 0) => {
  const activeUsers = await User.find({ 'subscription.status': 'active' });

  const total = activeUsers.reduce((sum, u) => {
    return sum + (SUBSCRIPTION_FEE[u.subscription.plan] || 0);
  }, 0);

  const portion = total * 0.5; // 50% goes to prizes

  return {
    total: portion + jackpotCarryover,
    fiveMatch: portion * 0.4 + jackpotCarryover, // 40% + carryover
    fourMatch: portion * 0.35,                    // 35%
    threeMatch: portion * 0.25,                   // 25%
  };
};

// Split prize amount equally among winning count
export const splitPrize = (poolAmount, winnerCount) => {
  if (!winnerCount || winnerCount === 0) return 0;
  return parseFloat((poolAmount / winnerCount).toFixed(2));
};

// Calculate charity contribution for a user at subscription time
export const calculateCharityContribution = (subscriptionFee, charityPercentage) => {
  return parseFloat(((subscriptionFee * charityPercentage) / 100).toFixed(2));
};
