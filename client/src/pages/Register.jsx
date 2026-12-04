import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: '',
    department: '',
    branch: '',
    year: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await register({ ...form, year: Number(form.year) });
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card max-w-md mx-auto">
      <h1 className="text-xl font-bold mb-1">Create your account</h1>
      <p className="text-sm text-gray-500 mb-6">Join your campus community.</p>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2 mb-4">
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="fullName">
            Full name
          </label>
          <input id="fullName" name="fullName" className="input" value={form.fullName} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="email">
            Email
          </label>
          <input id="email" name="email" type="email" className="input" value={form.email} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="username">
            Username
          </label>
          <input id="username" name="username" className="input" value={form.username} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input id="password" name="password" type="password" className="input" value={form.password} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="confirmPassword">
            Confirm password
          </label>
          <input id="confirmPassword" name="confirmPassword" type="password" className="input" value={form.confirmPassword} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="department">
            Department
          </label>
          <input id="department" name="department" className="input" value={form.department} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="branch">
            Branch
          </label>
          <input id="branch" name="branch" className="input" value={form.branch} onChange={handleChange} required />
        </div>
        <div>
          <label className="label" htmlFor="year">
            Year
          </label>
          <input id="year" name="year" type="number" min="1" max="6" className="input" value={form.year} onChange={handleChange} required />
        </div>
        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {busy ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="text-sm text-gray-500 mt-4 text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-[#4F46E5] font-medium">
          Login
        </Link>
      </p>
    </div>
  );
}
