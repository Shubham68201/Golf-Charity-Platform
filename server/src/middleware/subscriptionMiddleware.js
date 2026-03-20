import User from '../models/User.js';

export const requireSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const now = new Date();
    const isExpired =
      user.subscription.endDate && now > new Date(user.subscription.endDate);

    if (isExpired && user.subscription.status === 'active') {
      user.subscription.status = 'lapsed';
      await user.save();
    }

    if (user.subscription.status !== 'active') {
      return res.status(403).json({
        message: 'Active subscription required',
        subscriptionStatus: user.subscription.status,
      });
    }

    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
