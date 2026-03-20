import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editScores, setEditScores] = useState('');

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      toast.error(err?.message || err || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEditScores = async (id) => {
    try {
      const scoresArray = editScores.split(',').map(s => ({ value: parseInt(s.trim()) })).filter(s => !isNaN(s.value));
      await api.put(`/admin/users/${id}/scores`, { scores: scoresArray });
      toast.success('Scores updated');
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err?.message || err || 'Failed to update scores');
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="flex justify-center py-20"><span className="loading loading-spinner text-primary"></span></div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Manage Users</h1>
        <input 
          type="text" 
          placeholder="Search users..." 
          className="input input-bordered w-full max-w-xs bg-base-200"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto glass-card">
        <table className="table">
          <thead>
            <tr>
              <th>Name / Email</th>
              <th>Role</th>
              <th>Subscription</th>
              <th>Charity %</th>
              <th>Scores Logged</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => (
              <tr key={u._id} className="hover:bg-white/5">
                <td>
                  <div className="font-bold">{u.name}</div>
                  <div className="text-sm opacity-50">{u.email}</div>
                </td>
                <td>
                  <span className={`badge ${u.role === 'admin' ? 'badge-primary' : 'badge-ghost'}`}>{u.role}</span>
                </td>
                <td>
                  <div className="flex flex-col">
                    <span className={`badge badge-sm ${u.subscription?.status === 'active' ? 'badge-success text-success-content' : 'badge-error text-error-content'}`}>
                      {u.subscription?.status || 'inactive'}
                    </span>
                    {u.subscription?.plan && <span className="text-xs opacity-50 mt-1 uppercase">{u.subscription.plan}</span>}
                  </div>
                </td>
                <td>{u.charityPercentage}%</td>
                <td>
                  {editingId === u._id ? (
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        className="input input-sm input-bordered w-32" 
                        placeholder="45, 12, 33..."
                        value={editScores}
                        onChange={(e) => setEditScores(e.target.value)}
                      />
                      <button onClick={() => handleEditScores(u._id)} className="btn btn-sm btn-success">Save</button>
                      <button onClick={() => setEditingId(null)} className="btn btn-sm btn-ghost">Cancel</button>
                    </div>
                  ) : (
                    <div className="flex gap-1">
                      {u.scores?.length ? u.scores.map((s, i) => (
                        <div key={i} className="w-6 h-6 rounded-full bg-base-300 flex items-center justify-center text-xs font-bold border border-white/10">
                          {s.value}
                        </div>
                      )) : <span className="opacity-50 italic text-sm">None</span>}
                    </div>
                  )}
                </td>
                <td>
                  {editingId !== u._id && (
                    <button 
                      className="btn btn-xs btn-outline"
                      onClick={() => {
                        setEditingId(u._id);
                        setEditScores(u.scores.map(s => s.value).join(', '));
                      }}
                    >
                      Edit Scores
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="text-center py-8 text-neutral-500">No users found.</div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;
