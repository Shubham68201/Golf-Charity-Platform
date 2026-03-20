import Razorpay from 'razorpay';
import crypto from 'crypto';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import { sendSubscriptionEmail } from '../services/emailService.js';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PLAN_AMOUNTS = { monthly: 99900, yearly: 999900 }; // in paise
const PLAN_DURATION = {
  monthly: 30 * 24 * 60 * 60 * 1000,
  yearly: 365 * 24 * 60 * 60 * 1000,
};

// @desc    Create Razorpay order
// @route   POST /api/subscription/create-order
export const createOrder = asyncHandler(async (req, res) => {
  const { plan } = req.body;
  if (!plan || !PLAN_AMOUNTS[plan]) {
    res.status(400);
    throw new Error('Invalid plan. Choose monthly or yearly');
  }

  try {
    const order = await razorpay.orders.create({
      amount: PLAN_AMOUNTS[plan],
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      notes: { plan, userId: req.user.id },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      plan,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay Error:', error);
    
    // Check for authentication failures
    if (error.statusCode === 401 || (error.error && error.error.reason === 'invalid_api_key')) {
      res.status(400);
      throw new Error('Payment gateway configuration error. Please check your Razorpay keys in .env.');
    }
    
    res.status(500);
    throw new Error(error.message || 'Failed to create subscription order');
  }
});

// @desc    Verify Razorpay payment and activate subscription
// @route   POST /api/subscription/verify
export const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !plan) {
    res.status(400);
    throw new Error('Missing payment verification fields');
  }

  // HMAC signature verification
  const generatedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (generatedSignature !== razorpay_signature) {
    res.status(400);
    throw new Error('Payment verification failed: Invalid signature');
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.subscription.status = 'active';
  user.subscription.plan = plan;
  user.subscription.startDate = new Date();
  user.subscription.endDate = new Date(Date.now() + PLAN_DURATION[plan]);
  user.subscription.razorpayOrderId = razorpay_order_id;
  user.subscription.razorpayPaymentId = razorpay_payment_id;
  await user.save();

  // Send welcome email (non-blocking)
  sendSubscriptionEmail(user).catch(() => {});

  res.json({
    message: 'Subscription activated successfully',
    subscription: user.subscription,
  });
});

// @desc    Get subscription status
// @route   GET /api/subscription/status
export const getStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select('subscription');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(user.subscription);
});
