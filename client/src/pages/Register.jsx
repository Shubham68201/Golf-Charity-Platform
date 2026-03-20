import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser } from '../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return toast.error("Passwords don't match");
    }

    try {
      const { name, email, password } = formData;
      await dispatch(registerUser({ name, email, password })).unwrap();
      navigate('/dashboard');
      toast.success('Account created successfully!');
    } catch (err) {
      toast.error(err?.message || err || 'Registration failed');
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center p-4 py-12 relative overflow-hidden">
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-gold-600 opacity-10 rounded-full blur-[100px] z-0"></div>
      
      <div className="glass-card w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold">Join the Club</h2>
          <p className="text-neutral-400 mt-2">Create an account to start playing and giving</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control w-full">
            <label className="label"><span className="label-text text-neutral-300">Full Name</span></label>
            <input
              type="text"
              name="name"
              placeholder="John Doe"
              className="input input-bordered w-full bg-base-200 border-white/10"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-control w-full">
            <label className="label"><span className="label-text text-neutral-300">Email Address</span></label>
            <input
              type="email"
              name="email"
              placeholder="you@example.com"
              className="input input-bordered w-full bg-base-200 border-white/10"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-control w-full">
            <label className="label"><span className="label-text text-neutral-300">Password</span></label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 border-white/10"
              value={formData.password}
              onChange={handleChange}
              required minLength="6"
            />
          </div>

          <div className="form-control w-full">
            <label className="label"><span className="label-text text-neutral-300">Confirm Password</span></label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              className="input input-bordered w-full bg-base-200 border-white/10"
              value={formData.confirmPassword}
              onChange={handleChange}
              required minLength="6"
            />
          </div>

          <button type="submit" className="btn btn-gold w-full mt-6" disabled={loading}>
            {loading ? <span className="loading loading-spinner"></span> : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-6 text-neutral-400">
          Already have an account?{' '}
          <Link to="/login" className="text-gold-400 hover:text-gold-300 font-medium">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
