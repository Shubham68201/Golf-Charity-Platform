import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logoutUser } from '../features/auth/authSlice';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/login');
      toast.success('Logged out successfully');
    } catch (err) {
      toast.error('Failed to log out');
    }
  };

  return (
    <div className="navbar bg-base-100 border-b border-white/10 sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
      <div className="navbar-start">
        <div className="dropdown">
          <label tabIndex={0} className="btn btn-ghost lg:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </label>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-200 rounded-box w-52 border border-white/10">
            <li><Link to="/charities">Charities</Link></li>
            <li><Link to="/draws">Draw Results</Link></li>
            {!isAuthenticated && <li><Link to="/pricing" className="text-gold-400">Subscribe</Link></li>}
          </ul>
        </div>
        <Link to="/" className="btn btn-ghost normal-case text-xl flex gap-2">
          <div className="w-8 h-8 rounded-full gradient-gold flex items-center justify-center text-navy-900 font-bold">G</div>
          <span className="hidden sm:inline">Golf Charity</span>
        </Link>
      </div>
      
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-2">
          <li><Link to="/charities">Charities</Link></li>
          <li><Link to="/draws">Draw Results</Link></li>
          {!isAuthenticated && (
            <li><Link to="/pricing" className="text-gold-400 font-semibold">Subscribe</Link></li>
          )}
        </ul>
      </div>

      <div className="navbar-end gap-2">
        {isAuthenticated ? (
          <div className="dropdown dropdown-end">
            <label tabIndex={0} className="btn btn-ghost btn-circle avatar placeholder">
              <div className="bg-neutral text-neutral-content rounded-full w-10 border border-white/20">
                <span>{user?.name?.charAt(0).toUpperCase()}</span>
              </div>
            </label>
            <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-200 rounded-box w-52 border border-white/10">
              <li className="menu-title px-4 py-2 opacity-60">{user?.email}</li>
              <li><Link to="/dashboard">Dashboard</Link></li>
              {user?.role === 'admin' && (
                <li><Link to="/admin/users" className="text-info">Admin Panel</Link></li>
              )}
              <div className="divider my-0"></div>
              <li><button onClick={handleLogout} className="text-error">Logout</button></li>
            </ul>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost hidden sm:flex">Log in</Link>
            <Link to="/register" className="btn btn-gold">Join Now</Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
