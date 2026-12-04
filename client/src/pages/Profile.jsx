import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    bio: '',
    skills: '',
    interests: '',
    github: '',
    linkedin: '',
    website: '',
  });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const username = user?.username || 'teststudent';

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await api.get(`/profile/${username}`);
        const data = res.data.profile || res.data.user || res.data;
        setProfile(data);
        setForm({
          bio: data.bio || '',
          skills: Array.isArray(data.skills) ? data.skills.join(', ') : data.skills || '',
          interests: Array.isArray(data.interests)
            ? data.interests.join(', ')
            : data.interests || '',
          github: data.github || '',
          linkedin: data.linkedin || '',
          website: data.website || '',
        });
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, [username]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const payload = {
        bio: form.bio,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        interests: form.interests.split(',').map((s) => s.trim()).filter(Boolean),
        github: form.github,
        linkedin: form.linkedin,
        website: form.website,
      };
      const res = await api.put('/profile', payload);
      const data = res.data.profile || res.data.user || res.data;
      setProfile(data);
      setMessage('Profile saved.');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  if (!user) {
    return (
      <div className="card text-center">
        <p className="text-gray-700">Please log in to view your profile.</p>
        <Link to="/login" className="btn-primary inline-block mt-4">
          Login
        </Link>
      </div>
    );
  }

  if (loading) return <p className="text-sm text-gray-500">Loading profile...</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Profile</h1>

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

      {profile && (
        <div className="card">
          <h2 className="text-lg font-bold">{profile.fullName || user.fullName}</h2>
          <p className="text-sm text-gray-500">@{profile.username || user.username}</p>
          <p className="text-sm text-gray-600 mt-2">
            {[profile.department, profile.branch, profile.year ? `Year ${profile.year}` : '']
              .filter(Boolean)
              .join(' · ') || [user.department, user.branch, user.year ? `Year ${user.year}` : ''].filter(Boolean).join(' · ')}
          </p>
          {profile.bio && <p className="text-sm text-gray-700 mt-3">{profile.bio}</p>}
          {Array.isArray(profile.skills) && profile.skills.length > 0 && (
            <p className="text-sm mt-3">
              <span className="font-medium">Skills: </span>
              {profile.skills.join(', ')}
            </p>
          )}
          {Array.isArray(profile.interests) && profile.interests.length > 0 && (
            <p className="text-sm mt-1">
              <span className="font-medium">Interests: </span>
              {profile.interests.join(', ')}
            </p>
          )}
          <div className="text-sm mt-3 space-y-1">
            {profile.github && (
              <p>
                GitHub:{' '}
                <a href={profile.github} target="_blank" rel="noreferrer" className="text-[#4F46E5]">
                  {profile.github}
                </a>
              </p>
            )}
            {profile.linkedin && (
              <p>
                LinkedIn:{' '}
                <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-[#4F46E5]">
                  {profile.linkedin}
                </a>
              </p>
            )}
            {profile.website && (
              <p>
                Website:{' '}
                <a href={profile.website} target="_blank" rel="noreferrer" className="text-[#4F46E5]">
                  {profile.website}
                </a>
              </p>
            )}
          </div>
        </div>
      )}

      <form onSubmit={handleSave} className="card space-y-3">
        <h2 className="font-semibold">Edit profile</h2>
        <div>
          <label className="label" htmlFor="bio">
            Bio
          </label>
          <textarea id="bio" name="bio" className="input resize-none" rows="3" value={form.bio} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="skills">
            Skills (comma-separated)
          </label>
          <input id="skills" name="skills" className="input" value={form.skills} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="interests">
            Interests (comma-separated)
          </label>
          <input id="interests" name="interests" className="input" value={form.interests} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="github">
            GitHub
          </label>
          <input id="github" name="github" className="input" value={form.github} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="linkedin">
            LinkedIn
          </label>
          <input id="linkedin" name="linkedin" className="input" value={form.linkedin} onChange={handleChange} />
        </div>
        <div>
          <label className="label" htmlFor="website">
            Website
          </label>
          <input id="website" name="website" className="input" value={form.website} onChange={handleChange} />
        </div>
        <button type="submit" className="btn-primary">
          Save profile
        </button>
      </form>
    </div>
  );
}
