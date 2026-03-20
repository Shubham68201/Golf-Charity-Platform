import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminCharities = () => {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', description: '', website: '', isFeatured: false, image: null });
  const [editingId, setEditingId] = useState(null);

  const fetchCharities = async () => {
    try {
      const res = await api.get('/charities');
      setCharities(res.data);
    } catch (err) {
      toast.error(err?.message || err || 'Failed to load charities');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCharities();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file') setFormData({ ...formData, image: files[0] });
    else if (type === 'checkbox') setFormData({ ...formData, [name]: checked });
    else setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('website', formData.website);
    data.append('isFeatured', formData.isFeatured);
    if (formData.image instanceof File) {
      data.append('image', formData.image);
    }

    try {
      if (editingId) {
        await api.put(`/admin/charities/${editingId}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Charity updated');
      } else {
        await api.post('/admin/charities', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Charity created');
      }
      setEditingId(null);
      setFormData({ name: '', description: '', website: '', isFeatured: false, image: null });
      fetchCharities();
      document.getElementById('charity-modal').close();
    } catch (err) {
      toast.error(err?.message || err || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this charity? This breaks history.')) return;
    try {
      await api.delete(`/admin/charities/${id}`);
      toast.success('Charity deleted');
      fetchCharities();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const openEdit = (charity) => {
    setEditingId(charity._id);
    setFormData({
      name: charity.name,
      description: charity.description,
      website: charity.website || '',
      isFeatured: charity.isFeatured,
      image: charity.imageUrl // Just string ref, not file
    });
    document.getElementById('charity-modal').showModal();
  };

  const openNew = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', website: '', isFeatured: false, image: null });
    document.getElementById('charity-modal').showModal();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Manage Charities</h1>
        <button className="btn btn-gold" onClick={openNew}>+ Add Charity</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && <span className="loading loading-spinner text-primary mx-auto col-span-full"></span>}
        {charities.map(c => (
          <div key={c._id} className="glass-card flex flex-col overflow-hidden group">
            <div className="h-40 bg-base-300 relative">
              {c.imageUrl && <img src={c.imageUrl} alt={c.name} className="w-full h-full object-cover" />}
              {c.isFeatured && <div className="absolute top-2 right-2 badge badge-warning">Featured</div>}
            </div>
            <div className="p-4 flex-grow flex flex-col">
              <h3 className="text-xl font-bold mb-1 line-clamp-1">{c.name}</h3>
              <p className="text-xs text-neutral-400 mb-4 line-clamp-2">{c.description}</p>
              
              <div className="mt-auto flex gap-2 w-full">
                <button onClick={() => openEdit(c)} className="btn btn-xs flex-1 border-white/10 hover:border-gold-500">Edit</button>
                <button onClick={() => handleDelete(c._id)} className="btn btn-xs btn-error btn-outline flex-1">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <dialog id="charity-modal" className="modal modal-bottom sm:modal-middle">
        <div className="modal-box bg-base-200 border border-white/10">
          <h3 className="font-bold text-lg mb-4">{editingId ? 'Edit Charity' : 'New Charity'}</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-control">
              <label className="label"><span className="label-text">Name</span></label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} className="input input-sm input-bordered bg-base-300" required />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Description</span></label>
              <textarea name="description" value={formData.description} onChange={handleInputChange} className="textarea textarea-bordered bg-base-300" rows="3" required></textarea>
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Website</span></label>
              <input type="url" name="website" value={formData.website} onChange={handleInputChange} className="input input-sm input-bordered bg-base-300" />
            </div>
            <div className="form-control">
              <label className="label"><span className="label-text">Image Upload (Replaces old)</span></label>
              <input type="file" name="image" onChange={handleInputChange} className="file-input file-input-sm file-input-bordered bg-base-300 w-full" accept="image/*" />
            </div>
            <div className="form-control flex-row items-center gap-4 mt-2">
              <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleInputChange} className="checkbox checkbox-primary" />
              <label className="label-text">Feature this charity on homepage</label>
            </div>
            <div className="modal-action">
              <button type="submit" className="btn btn-gold w-32">Save</button>
              <button type="button" className="btn" onClick={() => document.getElementById('charity-modal').close()}>Cancel</button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
};

export default AdminCharities;
