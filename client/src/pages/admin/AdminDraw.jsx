import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminDraw = () => {
  const [type, setType] = useState('algorithmic');
  const [jackpot, setJackpot] = useState('');
  const [simulatedData, setSimulatedData] = useState(null);
  const [runData, setRunData] = useState(null);
  const [drawHistory, setDrawHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  // Month bounds checking
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const fetchHistory = async () => {
    try {
      const res = await api.get('/draws/all'); // ✅ was /admin/draws/all
      setDrawHistory(res.data);
    } catch (err) {
      toast.error(err?.message || err || 'Failed to load draw history');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await api.post('/draws/simulate', { type }); // ✅ was /admin/draws/simulate
      setSimulatedData(res.data);
      toast.success('Simulation complete');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRun = async () => {
    if (!window.confirm(`Are you sure you want to run the draw for ${currentMonth}/${currentYear}? This will save to the database.`)) return;
    setLoading(true);
    try {
      const res = await api.post('/draws/run', { type, jackpotCarryover: jackpot || 0 }); // ✅ was /admin/draws/run
      setRunData(res.data);
      toast.success('Draw saved successfully. Awaiting publish.');
      fetchHistory();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (id) => {
    if (!window.confirm('Publishing will detect winners and send emails. Proceed?')) return;
    setLoading(true);
    try {
      const res = await api.post(`/draws/publish/${id}`); // ✅ was /admin/draws/publish/:id
      toast.success(res.data.message);
      setRunData(null);
      fetchHistory();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const existingCurrentMonthDraw = drawHistory.find(d => d.month === currentMonth && d.year === currentYear);

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Draw Engine Control</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Draw Configuration & Actions */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold mb-6 border-b border-white/10 pb-2">Run Draw for {currentMonth}/{currentYear}</h2>
          
          {existingCurrentMonthDraw?.status === 'published' ? (
            <div className="bg-success/10 text-success p-4 rounded-lg border border-success/20">
              <h3 className="font-bold flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Already Published
              </h3>
              <p className="mt-1 text-sm">The draw for this month has already been run and published.</p>
            </div>
          ) : existingCurrentMonthDraw?.status === 'simulated' || runData ? (
            <div className="bg-warning/10 border border-warning/20 p-6 rounded-xl">
              <h3 className="text-warning font-bold text-lg mb-4">Draw Run Completed — Awaiting Publish</h3>
              <div className="flex gap-3 justify-center mb-6">
                {(runData?.numbers || existingCurrentMonthDraw.numbers).map((n, i) => (
                  <div key={i} className="w-12 h-12 rounded-full gradient-gold flex items-center justify-center text-navy-900 text-xl font-bold">
                    {n}
                  </div>
                ))}
              </div>
              <button 
                onClick={() => handlePublish(runData?._id || existingCurrentMonthDraw._id)} 
                className="btn btn-warning w-full"
                disabled={loading}
              >
                {loading ? <span className="loading loading-spinner"></span> : 'Publish & Notify Winners'}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="form-control">
                <label className="label"><span className="label-text text-neutral-300 font-semibold">Draw Type</span></label>
                <select className="select select-bordered bg-base-200" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="algorithmic">Algorithmic (Inverted Frequency Weighting)</option>
                  <option value="random">Pure Random (Uniform Distribution)</option>
                </select>
                <label className="label"><span className="label-text-alt text-neutral-500">Algorithmic favors numbers logged less frequently.</span></label>
              </div>

              <div className="form-control">
                <label className="label"><span className="label-text text-neutral-300 font-semibold">Jackpot Carryover (₹)</span></label>
                <input type="number" className="input input-bordered bg-base-200" placeholder="0" value={jackpot} onChange={(e) => setJackpot(e.target.value)} />
              </div>

              <div className="flex gap-4 pt-4 border-t border-white/5">
                <button onClick={handleSimulate} disabled={loading} className="btn btn-outline flex-1">
                  Simulate Draw
                </button>
                <button onClick={handleRun} disabled={loading} className="btn btn-gold flex-1">
                  Run & Save to DB
                </button>
              </div>

              {simulatedData && !runData && (
                <div className="mt-6 p-4 bg-base-300 rounded-lg">
                  <span className="text-xs text-info uppercase font-bold tracking-widest mb-2 block">Simulation Result</span>
                  <div className="flex gap-2 justify-center">
                    {simulatedData.numbers.map((n, i) => (
                      <div key={i} className="w-10 h-10 rounded-full border border-info flex items-center justify-center font-bold">{n}</div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* History List */}
        <div className="glass-card p-6 flex flex-col max-h-[600px]">
          <h2 className="text-xl font-bold mb-4 border-b border-white/10 pb-2">Draw History</h2>
          <div className="overflow-y-auto pr-2 space-y-4 flex-grow">
            {drawHistory.map(d => (
              <div key={d._id} className="p-4 bg-base-200 rounded-lg border border-white/5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-20">
                  <div className="font-bold">{d.month}/{d.year}</div>
                  <div className={`text-xs ${d.status === 'published' ? 'text-success' : 'text-warning'}`}>{d.status}</div>
                </div>
                <div className="flex-grow flex gap-1 justify-center sm:justify-start">
                  {d.numbers.map((n, i) => (
                    <div key={i} className="w-8 h-8 rounded-full bg-base-100 flex items-center justify-center text-xs font-bold ring-1 ring-white/10">
                      {n}
                    </div>
                  ))}
                </div>
                <div className="w-24 text-right">
                  <div className="text-xs text-neutral-400">Total Pool</div>
                  <div className="font-bold text-sm">₹{d.prizePool?.total?.toLocaleString() || 0}</div>
                </div>
              </div>
            ))}
            {drawHistory.length === 0 && <p className="text-neutral-500 italic text-center py-4">No history found</p>}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDraw;