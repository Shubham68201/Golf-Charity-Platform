import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative py-24 sm:py-32 overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-800 to-black z-10"></div>
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] bg-[length:20px_20px] opacity-20 z-10"></div>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary opacity-20 rounded-full blur-[100px] z-10 animate-float"></div>
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-gold-600 opacity-10 rounded-full blur-[120px] z-10 animate-float" style={{ animationDelay: '1.5s' }}></div>
        </div>

        <div className="relative z-20 container mx-auto px-4 text-center">
          <div className="inline-block px-4 py-1.5 rounded-full border border-gold-500/30 bg-gold-500/10 text-gold-400 font-semibold mb-6 uppercase tracking-wider text-sm backdrop-blur-md">
            Golf With Purpose
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold mb-6 text-white leading-tight font-sans">
            Drive Impact. <br />
            <span className="text-gradient">Win Together.</span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-neutral-300 mb-10">
            Join the premier subscription platform uniting golfers constraint-free.
            Log your scores, fund amazing charities, and enter our monthly algorithmic draw to win big.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/pricing" className="btn btn-gold btn-lg w-full sm:w-auto shadow-[0_0_20px_rgba(230,181,32,0.3)]">
              Start Your Subscription
            </Link>
            <Link to="/charities" className="btn btn-outline border-white/20 text-white hover:bg-white/10 hover:border-white/30 btn-lg w-full sm:w-auto backdrop-blur-sm">
              Explore Charities
            </Link>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-24 bg-base-100 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-neutral-400 max-w-xl mx-auto">Three simple steps to maximize your golf game's impact.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="glass-card p-8 text-center relative overflow-hidden group hover:border-gold-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 text-8xl font-black group-hover:text-gold-500 transition-colors">1</div>
              <div className="w-16 h-16 rounded-full gradient-gold flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-navy-900">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Subscribe</h3>
              <p className="text-neutral-400">Join for ₹999/mo. 50% funds the prize pool, and at least 10% goes directly to a charity of your choice.</p>
            </div>
            
            <div className="glass-card p-8 text-center relative overflow-hidden group hover:border-gold-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 text-8xl font-black group-hover:text-gold-500 transition-colors">2</div>
              <div className="w-16 h-16 rounded-full bg-base-300 flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-white border border-white/10 group-hover:border-gold-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Play & Log</h3>
              <p className="text-neutral-400">Play golf anywhere. Log up to 5 rolling scores (1-45) to build your algorithmic entry profile.</p>
            </div>

            <div className="glass-card p-8 text-center relative overflow-hidden group hover:border-gold-500/30 transition-all duration-300">
              <div className="absolute top-0 right-0 p-4 opacity-5 text-8xl font-black group-hover:text-gold-500 transition-colors">3</div>
              <div className="w-16 h-16 rounded-full bg-base-300 flex items-center justify-center mx-auto mb-6 text-2xl font-bold text-white border border-white/10 group-hover:border-gold-500/30">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
              </div>
              <h3 className="text-2xl font-bold mb-3">Win</h3>
              <p className="text-neutral-400">Match 3, 4, or 5 numbers in our monthly algorithmic draw to win massive cash prizes from the pool.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
