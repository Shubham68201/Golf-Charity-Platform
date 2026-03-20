import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, verifyPayment } from '../features/subscription/subscriptionSlice';
import { fetchMe } from '../features/auth/authSlice';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Pricing = () => {
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.subscription);

  // If already subscribed and active, redirect to dashboard
  if (user?.subscription?.status === 'active') {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubscribe = async () => {
    if (!isAuthenticated) {
      toast('Please log in or register to subscribe');
      return navigate('/register', { state: { from: { pathname: '/pricing' } } });
    }

    try {
      // 1. Create order
      const orderData = await dispatch(createOrder(selectedPlan)).unwrap();

      // 2. Open Razorpay Checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Golf Charity Platform',
        description: `${selectedPlan === 'monthly' ? 'Monthly' : 'Yearly'} Subscription`,
        order_id: orderData.orderId,
        handler: async (response) => {
          try {
            // 3. Verify Payment
            await dispatch(
              verifyPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                plan: selectedPlan,
              })
            ).unwrap();

            // 4. Update user state & redirect
            await dispatch(fetchMe()).unwrap();
            toast.success('Subscription activated! Welcome to the club.');
            navigate('/dashboard');
          } catch (err) {
            console.error("Verification Error:", err);

            toast.error(err?.message || 'Payment verification failed.');
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        image: 'https://cdn-icons-png.flaticon.com/512/1041/1041040.png', // Default golf icon
        theme: {
          color: '#e6b520', // gold
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toast.error(`Payment Failed: ${response.error.description}`);
      });
      rzp.open();
    } catch (err) {
      toast.error(err?.message || err || 'Failed to initiate payment');
    }
  };

  return (
    <div className="py-20 bg-base-100 min-h-screen">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Choose Your Impact</h1>
          <p className="text-xl text-neutral-400">Unlock full access and fund charities automatically.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-8 justify-center items-center md:items-stretch">

          {/* Monthly Plan */}
          <div className={`glass-card p-8 w-full max-w-md relative transition-all duration-300 cursor-pointer ${selectedPlan === 'monthly' ? 'border-gold-500 shadow-[0_0_30px_rgba(230,181,32,0.15)] ring-1 ring-gold-500' : 'hover:border-white/20'}`}
            onClick={() => setSelectedPlan('monthly')}>
            <h3 className="text-2xl font-bold mb-2">Monthly</h3>
            <p className="text-neutral-400 mb-6">Perfect for casual golfers.</p>
            <div className="mb-6">
              <span className="text-5xl font-bold">₹999</span>
              <span className="text-neutral-400">/mo</span>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> Log unlimited scores (rolling 5 tracked)</li>
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> Automatic entry into monthly draws</li>
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> Minimum 10% goes to your chosen charity</li>
            </ul>
          </div>

          {/* Yearly Plan */}
          <div className={`glass-card p-8 w-full max-w-md relative transition-all duration-300 cursor-pointer ${selectedPlan === 'yearly' ? 'border-gold-500 shadow-[0_0_30px_rgba(230,181,32,0.15)] ring-1 ring-gold-500' : 'hover:border-white/20'}`}
            onClick={() => setSelectedPlan('yearly')}>
            <div className="absolute top-0 right-0 bg-gold-500 text-navy-900 text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-xl">
              SAVE 16%
            </div>
            <h3 className="text-2xl font-bold mb-2">Yearly</h3>
            <p className="text-neutral-400 mb-6">Maximize your impact and savings.</p>
            <div className="mb-6">
              <span className="text-5xl font-bold">₹9,999</span>
              <span className="text-neutral-400">/yr</span>
            </div>
            <ul className="space-y-4 mb-8">
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> All Monthly features</li>
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> 2 months entirely free</li>
              <li className="flex gap-2 items-center"><span className="text-gold-400">✓</span> Larger lump sum for charities</li>
            </ul>
          </div>

        </div>

        <div className="mt-12 text-center">
          <button
            onClick={handleSubscribe}
            disabled={loading}
            className="btn btn-gold btn-lg w-full max-w-md shadow-[0_0_20px_rgba(230,181,32,0.3)] animate-pulse hover:animate-none"
          >
            {loading ? <span className="loading loading-spinner"></span> : `Subscribe ${selectedPlan === 'monthly' ? 'Monthly' : 'Yearly'}`}
          </button>
          <p className="mt-4 text-sm text-neutral-500">Secure payments processed by Razorpay. Cancel anytime.</p>
        </div>
      </div>
    </div>
  );
};

export default Pricing;
