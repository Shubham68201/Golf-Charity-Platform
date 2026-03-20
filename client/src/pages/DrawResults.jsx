import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDraws } from '../features/draw/drawSlice';

const DrawResults = () => {
  const dispatch = useDispatch();
  const { draws, loading } = useSelector((state) => state.draw);

  useEffect(() => {
    dispatch(fetchDraws());
  }, [dispatch]);

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="py-12 bg-base-100 min-h-screen">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Draw Results</h1>
          <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
            Check the monthly winning algorithmic numbers. Match 3 or more to win cash prizes from the pool.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : draws.length === 0 ? (
          <div className="text-center py-20 glass-card">
            <div className="w-16 h-16 rounded-full bg-base-300 flex items-center justify-center mx-auto mb-4 text-neutral-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">No Draws Published Yet</h3>
            <p className="text-neutral-400">The first draw results will appear here at the end of the month.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {draws.map((draw, index) => (
              <div key={draw._id} className={`glass-card overflow-hidden ${index === 0 ? 'border-gold-500/50 shadow-[0_0_20px_rgba(230,181,32,0.1)]' : ''}`}>
                {index === 0 && (
                  <div className="bg-gold-500 text-navy-900 text-center py-2 font-bold uppercase tracking-widest text-sm">
                    Latest Draw
                  </div>
                )}
                
                <div className="p-6 sm:p-8 flex flex-col lg:flex-row gap-8 items-center">
                  
                  {/* Left: Month/Date */}
                  <div className="text-center lg:text-left min-w-[150px]">
                    <h2 className="text-3xl font-bold">{monthNames[draw.month - 1]}</h2>
                    <p className="text-xl text-neutral-400">{draw.year}</p>
                    <div className="mt-2 text-sm px-3 py-1 bg-base-300 text-neutral-300 rounded-full inline-block">
                      {draw.type === 'algorithmic' ? 'Algorithmic' : 'Random'} Draw
                    </div>
                  </div>

                  {/* Center: Balls */}
                  <div className="flex-grow flex justify-center">
                    <div className="flex gap-2 sm:gap-4 flex-wrap justify-center">
                      {draw.numbers.map((num, i) => (
                        <div key={i} className="w-12 h-12 sm:w-16 sm:h-16 rounded-full gradient-gold flex items-center justify-center text-navy-900 text-xl sm:text-2xl font-black shadow-lg">
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Prize Info */}
                  <div className="min-w-[200px] w-full lg:w-auto bg-base-300/50 rounded-xl p-4 border border-white/5">
                    <div className="flex justify-between items-center mb-2 pb-2 border-b border-white/10">
                      <span className="text-sm font-semibold text-neutral-400">Total Pool</span>
                      <span className="text-lg font-bold text-white">₹{draw.prizePool?.total?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-neutral-400">Match 5 <span className="opacity-50">(40%)</span></span>
                      <span className="text-sm font-medium text-gold-400">₹{draw.prizePool?.fiveMatch?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-neutral-400">Match 4 <span className="opacity-50">(35%)</span></span>
                      <span className="text-sm font-medium text-white">₹{draw.prizePool?.fourMatch?.toLocaleString() || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-neutral-400">Match 3 <span className="opacity-50">(25%)</span></span>
                      <span className="text-sm font-medium text-white">₹{draw.prizePool?.threeMatch?.toLocaleString() || 0}</span>
                    </div>
                    
                    {draw.jackpotCarryover > 0 && (
                      <div className="mt-3 text-xs bg-gold-500/10 text-gold-400 p-2 rounded text-center font-bold">
                        + ₹{draw.jackpotCarryover.toLocaleString()} Jackpot Rollover!
                      </div>
                    )}
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DrawResults;
