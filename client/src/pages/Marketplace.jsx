import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Marketplace() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: 'Good',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadItems() {
    try {
      const res = await api.get('/marketplace');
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
      const res = await api.post('/marketplace', { ...form, price: Number(form.price) });
      const newItem = res.data.data;
      setItems([newItem, ...items]);
      setForm({ title: '', description: '', price: '', category: '', condition: 'Good' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleSold(itemId) {
    try {
      const res = await api.patch(`/marketplace/${itemId}/sold`);
      const updated = res.data.data;
      setItems(
        items.map((item) =>
          item._id === itemId ? { ...item, status: updated.status || 'sold' } : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(itemId) {
    try {
      await api.delete(`/marketplace/${itemId}`);
      setItems(items.filter((item) => item._id !== itemId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Marketplace</h1>
      <p className="text-sm text-gray-500">
        No payments in v1 — contact the seller directly.
      </p>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {user && (
        <form onSubmit={handleCreate} className="card space-y-3">
          <h2 className="font-semibold">List an item</h2>
          <input name="title" className="input" placeholder="Title" value={form.title} onChange={handleChange} required />
          <textarea name="description" className="input resize-none" rows="3" placeholder="Description" value={form.description} onChange={handleChange} required />
          <input name="price" type="number" min="0" step="0.01" className="input" placeholder="Price" value={form.price} onChange={handleChange} required />
          <input name="category" className="input" placeholder="Category (e.g. Books, Electronics)" value={form.category} onChange={handleChange} />
          <select name="condition" className="input" value={form.condition} onChange={handleChange}>
            <option value="New">New</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Fair">Fair</option>
          </select>
          <button type="submit" className="btn-primary">
            Add item
          </button>
        </form>
      )}

      {loading && <p className="text-sm text-gray-500">Loading items...</p>}
      {!loading && items.length === 0 && (
        <p className="text-sm text-gray-500">No items for sale yet.</p>
      )}

      {items.map((item) => {
        const seller = item.seller || {};
        const isSeller =
          user && (user._id === seller._id || user.username === seller.username);
        const isAdmin = user && user.role === 'admin';
        const isSold = item.status === 'sold';
        return (
          <article key={item._id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold">{item.title}</h2>
                <p className="text-lg font-bold text-[#4F46E5] mt-1">₹{item.price}</p>
              </div>
              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  isSold ? 'bg-gray-100 text-gray-500' : 'bg-green-50 text-green-700'
                }`}
              >
                {item.status || 'available'}
              </span>
            </div>
            <p className="text-sm text-gray-700 mt-2">{item.description}</p>
            <p className="text-sm text-gray-500 mt-2">
              {item.category} · {item.condition}
              {seller.fullName ? ` · Seller: ${seller.fullName} (@${seller.username})` : ''}
            </p>
            {(isSeller || isAdmin) && (
              <div className="flex gap-2 mt-3">
                {!isSold && (
                  <button onClick={() => handleSold(item._id)} className="btn-secondary text-sm">
                    Mark sold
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
