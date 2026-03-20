import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminWinners = () => {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState(null);

  const fetchWinners = async () => {
    try {
      const res = await api.get('/admin/winners');
      setWinners(res.data);
    } catch (err) {
      toast.error(err?.message || err || 'Failed to load winners');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWinners();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      await api.put(`/admin/winners/${id}/verify`, { status });
      toast.success(`Winner ${status}`);
      fetchWinners();
    } catch (err) {
      toast.error(err?.message || err || 'Failed to verify winner');
    }
  };

  const handlePay = async (id) => {
    if (!window.confirm('Mark this winner as paid?')) return;
    try {
      await api.put(`/admin/winners/${id}/pay`);
      toast.success('Winner marked as paid');
      fetchWinners();
    } catch (err) {
      toast.error(err?.message || err || 'Failed to mark as paid');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><span className="loading loading-spinner text-primary"></span></div>;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Winner Verification</h1>

      <div className="overflow-x-auto glass-card">
        <table className="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Draw</th>
              <th>Match</th>
              <th>Prize</th>
              <th>Status</th>
              <th>Proof Image</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {winners.map(w => (
              <tr key={w._id} className="hover:bg-white/5">
                <td>
                  <div className="font-bold">{w.user?.name || 'Unknown'}</div>
                  <div className="text-xs opacity-50">{w.user?.email}</div>
                </td>
                <td>
                  <div className="font-bold">{w.draw?.month}/{w.draw?.year}</div>
                </td>
                <td>
                  <span className="badge badge-neutral">{w.matchCount} Numbers</span>
                  <div className="text-xs mt-1 text-gold-400">{w.matchedNumbers.join(', ')}</div>
                </td>
                <td className="font-bold text-success font-mono">
                  ₹{w.prizeAmount?.toLocaleString()}
                </td>
                <td>
                  <span className={`badge badge-sm ${
                    w.status === 'paid' ? 'badge-success text-success-content' :
                    w.status === 'verified' ? 'badge-info text-info-content' :
                    w.status === 'rejected' ? 'badge-error text-error-content' :
                    'badge-warning text-warning-content'
                  }`}>
                    {w.status.toUpperCase()}
                  </span>
                </td>
                <td>
                  {w.proofImageUrl ? (
                    <button 
                      onClick={() => {
                        setSelectedProof(w.proofImageUrl);
                        document.getElementById('proof-modal').showModal();
                      }}
                      className="btn btn-xs btn-outline btn-info flex gap-1"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" /></svg>
                      View Proof
                    </button>
                  ) : (
                    <span className="text-xs opacity-50 italic">Not Uploaded</span>
                  )}
                </td>
                <td>
                  <div className="flex flex-col gap-1">
                    {w.status === 'pending' && w.proofImageUrl && (
                      <div className="flex gap-1">
                        <button onClick={() => handleVerify(w._id, 'verified')} className="btn btn-xs btn-success">Verify</button>
                        <button onClick={() => handleVerify(w._id, 'rejected')} className="btn btn-xs btn-error">Reject</button>
                      </div>
                    )}
                    {w.status === 'verified' && (
                      <button onClick={() => handlePay(w._id)} className="btn btn-xs btn-primary w-full">Mark Paid</button>
                    )}
                    {(w.status === 'paid' || w.status === 'rejected') && (
                      <span className="text-xs opacity-50 italic text-center">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {winners.length === 0 && (
          <div className="text-center py-8 text-neutral-500">No winners found.</div>
        )}
      </div>

      <dialog id="proof-modal" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-base-100 border border-white/10 max-w-4xl p-2">
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2 z-10 bg-black/50 hover:bg-black/80">✕</button>
          </form>
          {selectedProof && <img src={selectedProof} alt="Winner Proof" className="w-full h-auto rounded-lg" />}
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
};

export default AdminWinners;
