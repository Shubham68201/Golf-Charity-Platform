const ScoreCard = ({ score, index }) => {
  const dateObj = new Date(score.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  
  // Color code based on how old the score is (index 0 is newest)
  const isTarget = index === 0;

  return (
    <div className={`p-4 rounded-xl flex items-center justify-between border transition-all ${isTarget ? 'bg-base-300/80 border-gold-500/50 shadow-[0_0_15px_rgba(230,181,32,0.1)]' : 'bg-base-200/50 border-white/5 hover:bg-base-300'}`}>
      
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl ${isTarget ? 'gradient-gold text-navy-900 shadow-md' : 'bg-base-100 text-white border border-white/10'}`}>
          {score.value}
        </div>
        <div>
          <p className="font-semibold text-white">Score Entry</p>
          <p className="text-sm text-neutral-400 flex items-center gap-1">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            {formattedDate}
          </p>
        </div>
      </div>
      
      {isTarget && (
        <div className="hidden sm:block text-xs font-bold text-gold-400 bg-gold-500/10 px-2 py-1 rounded">
          Latest
        </div>
      )}
    </div>
  );
};

export default ScoreCard;
