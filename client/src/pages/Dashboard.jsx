import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchScores, addScore } from '../features/scores/scoresSlice';
import { fetchCharities, updatePercentage } from '../features/charity/charitySlice';
import { fetchMyWinnings, uploadWinnerProof } from '../features/winners/winnerSlice';
import { fetchMe } from '../features/auth/authSlice';
import SubscriptionBanner from '../components/SubscriptionBanner';
import ScoreCard from '../components/ScoreCard';
import { Line } from 'react-chartjs-2';
import toast from 'react-hot-toast';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// Status badge helper
const StatusBadge = ({ status }) => {
  const map = {
    pending:  { cls: 'badge-warning',  label: 'Pending Proof' },
    verified: { cls: 'badge-success',  label: 'Verified' },
    rejected: { cls: 'badge-error',    label: 'Rejected' },
    paid:     { cls: 'badge-info',     label: 'Paid' },
  };
  const { cls, label } = map[status] || { cls: 'badge-neutral', label: status };
  return <span className={`badge border-none text-xs font-bold ${cls}`}>{label}</span>;
};

// Single winner card with proof upload
const WinnerCard = ({ winner }) => {
  const dispatch = useDispatch();
  const { uploading } = useSelector((state) => state.winners);
  const fileRef = useRef();

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await dispatch(uploadWinnerProof({ winnerId: winner._id, file })).unwrap();
      toast.success('Proof uploaded! Awaiting admin verification.');
    } catch (err) {
      toast.error(err || 'Upload failed');
    }
  };

  const monthName = new Date(0, (winner.draw?.month ?? 1) - 1).toLocaleString('default', { month: 'long' });

  return (
    <div className="p-4 bg-base-200 rounded-xl border border-white/5 flex flex-col gap-3">
      {/* Header row */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <p className="font-bold text-base">
            {monthName} {winner.draw?.year}
          </p>
          <p className="text-xs text-neutral-400">
            {winner.matchCount} numbers matched
          </p>
        </div>
        <StatusBadge status={winner.status} />
      </div>

      {/* Draw numbers vs matched */}
      <div className="flex flex-wrap gap-1">
        {winner.draw?.numbers?.map((n, i) => {
          const isMatch = winner.matchedNumbers?.includes(n);
          return (
            <div
              key={i}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ring-1 ${
                isMatch
                  ? 'gradient-gold text-navy-900 ring-gold-500'
                  : 'bg-base-100 text-neutral-400 ring-white/10'
              }`}
            >
              {n}
            </div>
          );
        })}
      </div>

      {/* Prize */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-400">Prize Amount</span>
        <span className="font-bold text-gold-400">
          ₹{winner.prizeAmount?.toLocaleString() ?? 0}
        </span>
      </div>

      {/* Proof upload section */}
      {winner.status === 'pending' && !winner.proofImageUrl && (
        <div className="pt-2 border-t border-white/5">
          <p className="text-xs text-neutral-400 mb-2">
            Upload proof to claim your prize (ID / bank details screenshot).
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            className="btn btn-xs btn-outline btn-gold w-full"
            disabled={uploading}
            onClick={() => fileRef.current.click()}
          >
            {uploading ? <span className="loading loading-spinner loading-xs"></span> : 'Upload Proof'}
          </button>
        </div>
      )}

      {winner.proofImageUrl && winner.status === 'pending' && (
        <p className="text-xs text-success border-t border-white/5 pt-2">
          ✓ Proof submitted — awaiting admin review
        </p>
      )}

      {winner.status === 'rejected' && (
        <div className="pt-2 border-t border-white/5">
          <p className="text-xs text-error mb-2">
            Proof was rejected. Please re-upload a valid document.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleUpload}
          />
          <button
            className="btn btn-xs btn-outline btn-error w-full"
            disabled={uploading}
            onClick={() => fileRef.current.click()}
          >
            {uploading ? <span className="loading loading-spinner loading-xs"></span> : 'Re-upload Proof'}
          </button>
        </div>
      )}

      {winner.status === 'paid' && (
        <p className="text-xs text-info border-t border-white/5 pt-2">
          🎉 Prize has been transferred to your account.
        </p>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────
const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items: scores, loading: scoresLoading } = useSelector((state) => state.scores);
  const { list: charities } = useSelector((state) => state.charity);
  const { items: winnings, loading: winnersLoading } = useSelector((state) => state.winners);

  const [scoreValue, setScoreValue] = useState('');
  const [percent, setPercent] = useState(user?.charityPercentage || 10);

  const isActive = user?.subscription?.status === 'active';

  useEffect(() => {
    if (isActive) {
      dispatch(fetchScores());
      dispatch(fetchCharities());
      dispatch(fetchMyWinnings());
    }
  }, [dispatch, isActive]);

  useEffect(() => {
    if (user?.charityPercentage) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPercent(user.charityPercentage);
    }
  }, [user]);

  const handleAddScore = async (e) => {
    e.preventDefault();
    if (!scoreValue || scoreValue < 1 || scoreValue > 45) {
      return toast.error('Score must be between 1 and 45');
    }
    try {
      await dispatch(addScore({ value: scoreValue })).unwrap();
      setScoreValue('');
      toast.success('Score logged successfully');
    } catch (err) {
      toast.error(err?.message || err || 'Failed to add score');
    }
  };

  const handleUpdatePercentage = async () => {
    if (percent < 10 || percent > 100) {
      return toast.error('Percentage must be between 10 and 100');
    }
    try {
      await dispatch(updatePercentage(percent)).unwrap();
      dispatch(fetchMe());
      toast.success('Charity percentage updated');
    } catch (err) {
      toast.error(err?.message || err || 'Failed to update percentage');
    }
  };

  const chartData = {
    labels: [...scores].reverse().map((_, i) => `Entry ${i + 1}`),
    datasets: [
      {
        label: 'Score History',
        data: [...scores].reverse().map(s => s.value),
        borderColor: '#e6b520',
        backgroundColor: 'rgba(230, 181, 32, 0.1)',
        borderWidth: 2,
        pointBackgroundColor: '#1e2d5a',
        pointBorderColor: '#e6b520',
        pointHoverBackgroundColor: '#4ade80',
        pointHoverBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f1629',
        titleColor: '#e6b520',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        min: 0,
        max: 50,
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: 'rgba(255, 255, 255, 0.5)' },
      },
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(255, 255, 255, 0.5)' },
      },
    },
  };

  const selectedCharity = charities.find(
    c => c._id === user?.charity?._id || c._id === user?.charity
  );

  return (
    <div className="py-8 bg-base-100 min-h-screen">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-3xl sm:text-4xl font-bold mb-8">
          Welcome, <span className="text-gold-400">{user?.name}</span>
        </h1>

        <SubscriptionBanner />

        {isActive && (
          <div className="space-y-8">

            {/* ── Winners Banner (only if they have winnings) ── */}
            {winnings.length > 0 && (
              <div className="glass-card p-6 border border-gold-500/30">
                <h2 className="text-2xl font-bold mb-1 flex items-center gap-2">
                  🏆 Your Winnings
                  <span className="badge badge-warning border-none ml-2">{winnings.length}</span>
                </h2>
                <p className="text-sm text-neutral-400 mb-6">
                  Upload proof to claim prizes marked as <span className="text-warning font-semibold">Pending</span>.
                </p>

                {winnersLoading ? (
                  <div className="flex justify-center py-6">
                    <span className="loading loading-spinner loading-md text-gold-400"></span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {winnings.map(w => (
                      <WinnerCard key={w._id} winner={w} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Main Grid ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

              {/* Left Column */}
              <div className="lg:col-span-2 space-y-8">

                <div className="glass-card p-6">
                  <h3 className="text-xl font-bold mb-4">Log New Score</h3>
                  <form onSubmit={handleAddScore} className="flex gap-4">
                    <input
                      type="number"
                      min="1"
                      max="45"
                      className="input input-bordered flex-grow bg-base-200 border-white/10 text-xl font-bold font-sans"
                      placeholder="Enter score (1-45)"
                      value={scoreValue}
                      onChange={(e) => setScoreValue(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-gold w-32" disabled={scoresLoading}>
                      {scoresLoading ? <span className="loading loading-spinner"></span> : 'Submit'}
                    </button>
                  </form>
                  <p className="text-xs text-neutral-400 mt-2">
                    Only your most recent 5 scores are tracked for algorithmic draws.
                  </p>
                </div>

                {scores.length > 0 && (
                  <div className="glass-card p-6 h-[300px] flex flex-col">
                    <h3 className="text-xl font-bold mb-4">Performance Trend</h3>
                    <div className="flex-grow relative">
                      <Line data={chartData} options={chartOptions} />
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="space-y-8">

                {/* Charity Widget */}
                <div className="glass-card p-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary opacity-20 rounded-bl-[100px] z-0 transition-transform group-hover:scale-110"></div>

                  <h3 className="text-xl font-bold mb-4 relative z-10 flex items-center justify-between">
                    Impact Settings
                    <div className="badge border-none bg-gold-500/20 text-gold-400">Active</div>
                  </h3>

                  {selectedCharity ? (
                    <div className="mb-6 relative z-10">
                      <p className="text-sm text-neutral-400 mb-1">Supporting</p>
                      <p className="font-bold text-lg text-white truncate" title={selectedCharity.name}>
                        {selectedCharity.name}
                      </p>
                    </div>
                  ) : (
                    <div className="mb-6 bg-error/10 text-error p-3 rounded-lg border border-error/20 text-sm">
                      No charity selected. Your contribution defaults to our featured charity pool.
                      Select one from the Charities page!
                    </div>
                  )}

                  <div className="relative z-10">
                    <p className="text-sm text-neutral-400 mb-2">Contribution Percentage</p>
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={percent}
                        onChange={(e) => setPercent(parseInt(e.target.value))}
                        className="range range-xs range-primary flex-grow"
                      />
                      <span className="font-bold text-gold-400 w-12 text-right">{percent}%</span>
                    </div>
                    <div className="flex justify-between mt-4">
                      <span className="text-xs text-neutral-500">Min: 10%</span>
                      {percent !== user?.charityPercentage && (
                        <button onClick={handleUpdatePercentage} className="btn btn-xs btn-outline btn-gold">
                          Save Change
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Score List */}
                <div className="glass-card p-6 flex flex-col max-h-[400px]">
                  <h3 className="text-xl font-bold mb-4 flex items-center justify-between">
                    Recent Scores
                    <span className="badge badge-neutral">{scores.length}/5</span>
                  </h3>
                  <div className="overflow-y-auto pr-2 space-y-3 flex-grow">
                    {scoresLoading && scores.length === 0 ? (
                      <div className="flex justify-center py-4">
                        <span className="loading loading-spinner"></span>
                      </div>
                    ) : scores.length === 0 ? (
                      <p className="text-center text-neutral-500 py-4 italic">No scores logged yet.</p>
                    ) : (
                      scores.map((score, idx) => (
                        <ScoreCard key={score._id} score={score} index={idx} />
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;