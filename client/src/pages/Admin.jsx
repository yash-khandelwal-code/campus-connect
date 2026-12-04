import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Admin() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }
    async function load() {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users'),
        ]);
        setStats(statsRes.data.data || null);
        setUsers(usersRes.data.data || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  async function handleSuspend(userId) {
    try {
      const res = await api.patch(`/admin/users/${userId}/suspend`);
      const updated = res.data.data;
      setUsers(
        users.map((u) =>
          u._id === userId
            ? { ...u, isSuspended: updated.isSuspended ?? !u.isSuspended }
            : u
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(userId) {
    try {
      await api.delete(`/admin/users/${userId}`);
      setUsers(users.filter((u) => u._id !== userId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="card">
        <h1 className="text-xl font-bold">Admin only</h1>
        <p className="text-sm text-gray-600 mt-2">
          You need an admin account to view this page.
        </p>
      </div>
    );
  }

  if (loading) return <p className="text-sm text-gray-500">Loading admin data...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Admin Dashboard</h1>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            ['Users', stats.users],
            ['Posts', stats.posts],
            ['Events', stats.events],
            ['Marketplace', stats.marketplaceItems],
            ['Lost & Found', stats.lostFoundItems],
          ].map(([label, value]) => (
            <div key={label} className="card text-center">
              <p className="text-2xl font-bold">{value ?? 0}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="card overflow-x-auto">
        <h2 className="font-semibold mb-3">Users</h2>
        {users.length === 0 ? (
          <p className="text-sm text-gray-500">No users found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-200">
                <th className="py-2 pr-2">Name</th>
                <th className="py-2 pr-2">Email</th>
                <th className="py-2 pr-2">Username</th>
                <th className="py-2 pr-2">Role</th>
                <th className="py-2 pr-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-gray-100">
                  <td className="py-2 pr-2">{u.fullName}</td>
                  <td className="py-2 pr-2">{u.email}</td>
                  <td className="py-2 pr-2">@{u.username}</td>
                  <td className="py-2 pr-2">{u.role}</td>
                  <td className="py-2 pr-2">{u.isSuspended ? 'Suspended' : 'Active'}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSuspend(u._id)}
                        className="btn-secondary !px-2 !py-1 text-xs"
                      >
                        {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                      </button>
                      <button onClick={() => handleDelete(u._id)} className="btn-danger">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
