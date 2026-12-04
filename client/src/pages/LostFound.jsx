import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function LostFound() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({
    title: '',
    description: '',
    type: 'lost',
    location: '',
    contact: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadItems() {
    try {
      const res = await api.get('/lostfound');
      setItems(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/lostfound', form);
      const newItem = res.data.data;
      setItems([newItem, ...items]);
      setForm({ title: '', description: '', type: 'lost', location: '', contact: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleResolve(itemId) {
    try {
      const res = await api.patch(`/lostfound/${itemId}/resolve`);
      const updated = res.data.data;
      setItems(
        items.map((item) =>
          item._id === itemId ? { ...item, status: updated.status || 'resolved' } : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(itemId) {
    try {
      await api.delete(`/lostfound/${itemId}`);
      setItems(items.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const visibleItems =
    filter === 'all' ? items : items.filter((item) => item.type === filter);

  const filterBtn = (value, label) => (
    <button
      key={value}
      onClick={() => setFilter(value)}
      className={`px-3 py-1.5 rounded-lg text-sm font-medium border ${
        filter === value
          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Lost &amp; Found</h1>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        {filterBtn('all', 'All')}
        {filterBtn('lost', 'Lost')}
        {filterBtn('found', 'Found')}
      </div>

      {user && (
        <form onSubmit={handleCreate} className="card space-y-3">
          <h2 className="font-semibold">Report an item</h2>
          <input name="title" className="input" placeholder="Title" value={form.title} onChange={handleChange} required />
          <textarea name="description" className="input resize-none" rows="3" placeholder="Description" value={form.description} onChange={handleChange} required />
          <select name="type" className="input" value={form.type} onChange={handleChange}>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
          <input name="location" className="input" placeholder="Location" value={form.location} onChange={handleChange} required />
          <input name="contact" className="input" placeholder="Contact (phone or email)" value={form.contact} onChange={handleChange} required />
          <button type="submit" className="btn-primary">
            Report item
          </button>
        </form>
      )}

      {loading && <p className="text-sm text-gray-500">Loading items...</p>}
      {!loading && visibleItems.length === 0 && (
        <p className="text-sm text-gray-500">No items here yet.</p>
      )}

      {visibleItems.map((item) => {
        const reporter = item.reporter || item.user || {};
        const isReporter =
          user &&
          ((reporter._id && user._id === reporter._id) ||
            (reporter.username && user.username === reporter.username));
        const isAdmin = user && user.role === 'admin';
        const isResolved = item.status === 'resolved';
        return (
          <article key={item._id} className="card">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold">{item.title}</h2>
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${
                  item.type === 'lost'
                    ? 'bg-red-50 text-red-700'
                    : 'bg-green-50 text-green-700'
                }`}
              >
                {item.type === 'lost' ? 'Lost' : 'Found'}
              </span>
            </div>
            <p className="text-sm text-gray-700 mt-2">{item.description}</p>
            <p className="text-sm text-gray-500 mt-2">
              Location: {item.location}
              {item.contact ? ` · Contact: ${item.contact}` : ''}
            </p>
            <p className="text-xs text-gray-400 mt-1">Status: {item.status || 'open'}</p>
            {(isReporter || isAdmin) && (
              <div className="flex gap-2 mt-3">
                {!isResolved && (
                  <button onClick={() => handleResolve(item._id)} className="btn-secondary text-sm">
                    Mark resolved
                  </button>
                )}
                <button onClick={() => handleDelete(item._id)} className="btn-danger">
                  Delete
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
