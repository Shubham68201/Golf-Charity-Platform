import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

const SubscriptionBanner = () => {
  const { user } = useSelector((state) => state.auth);
  
  if (user?.subscription?.status === 'active') return null;

  return (
    <div className="bg-base-200 border border-gold-500/50 rounded-xl p-6 mb-8 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="absolute top-[-50%] right-[-10%] w-64 h-64 bg-gold-600 opacity-10 rounded-full blur-[50px] z-0"></div>
      
      <div className="relative z-10 flex-grow text-center md:text-left">
        <div className="flex items-center gap-3 justify-center md:justify-start mb-2">
          <div className="w-10 h-10 rounded-full gradient-gold flex items-center justify-center text-navy-900 shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z" clipRule="evenodd" /></svg>
          </div>
          <h3 className="text-xl font-bold text-white">Unlock Your Potential</h3>
        </div>
        <p className="text-neutral-400 max-w-lg mx-auto md:mx-0">
          Subscribe to start logging your golf scores, entering our massive cash prize draws, and automatically funding charities with your play.
        </p>
      </div>
      
      <div className="relative z-10 flex-shrink-0 w-full md:w-auto">
        <Link to="/pricing" className="btn btn-gold w-full md:w-auto shadow-[0_0_15px_rgba(230,181,32,0.3)] animate-pulse hover:animate-none">
          View Plans
        </Link>
      </div>
    </div>
  );
};

export default SubscriptionBanner;
