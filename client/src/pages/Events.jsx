import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Events() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    location: '',
    category: '',
    capacity: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadEvents() {
    try {
      const res = await api.get('/events');
      setEvents(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = { ...form };
      if (payload.capacity) payload.capacity = Number(payload.capacity);
      const res = await api.post('/events', payload);
      const newEvent = res.data.data;
      setEvents([newEvent, ...events]);
      setForm({ title: '', description: '', date: '', location: '', category: '', capacity: '' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleRegister(eventId) {
    try {
      await api.post(`/events/${eventId}/register`);
      setMessage('Registered for the event!');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(eventId) {
    try {
      await api.delete(`/events/${eventId}`);
      setEvents(events.filter((ev) => ev._id !== eventId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Events</h1>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </p>
      )}
      {message && (
        <p className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-3 py-2">
          {message}
        </p>
      )}

      {user && (
        <form onSubmit={handleCreate} className="card space-y-3">
          <h2 className="font-semibold">Create an event</h2>
          <input name="title" className="input" placeholder="Title" value={form.title} onChange={handleChange} required />
          <textarea name="description" className="input resize-none" rows="3" placeholder="Description" value={form.description} onChange={handleChange} required />
          <input name="date" type="datetime-local" className="input" value={form.date} onChange={handleChange} required />
          <input name="location" className="input" placeholder="Location" value={form.location} onChange={handleChange} required />
          <input name="category" className="input" placeholder="Category (e.g. Workshop, Cultural, Sports)" value={form.category} onChange={handleChange} />
          <input name="capacity" type="number" min="1" className="input" placeholder="Capacity (optional)" value={form.capacity} onChange={handleChange} />
          <button type="submit" className="btn-primary">
            Create event
          </button>
        </form>
      )}

      {loading && <p className="text-sm text-gray-500">Loading events...</p>}
      {!loading && events.length === 0 && (
        <p className="text-sm text-gray-500">No events yet.</p>
      )}

      {events.map((ev) => {
        const organizer = ev.organizer || {};
        const isOrganizer =
          user && (user._id === organizer._id || user.username === organizer.username);
        const isAdmin = user && user.role === 'admin';
        return (
          <article key={ev._id} className="card">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-semibold">{ev.title}</h2>
              {(isOrganizer || isAdmin) && (
                <button onClick={() => handleDelete(ev._id)} className="btn-danger">
                  Delete
                </button>
              )}
            </div>
            <p className="text-sm text-gray-700 mt-1">{ev.description}</p>
            <p className="text-sm text-gray-500 mt-2">
              {ev.date ? new Date(ev.date).toLocaleString() : ''} · {ev.location}
            </p>
            {ev.category && (
              <span className="inline-block bg-indigo-50 text-[#4F46E5] text-xs font-medium px-2 py-1 rounded-full mt-2">
                {ev.category}
              </span>
            )}
            {organizer.fullName && (
              <p className="text-xs text-gray-400 mt-2">Organized by {organizer.fullName}</p>
            )}
            {user && (
              <div className="mt-3">
                <button onClick={() => handleRegister(ev._id)} className="btn-primary text-sm">
                  Register
                </button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
