import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Feed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [commentText, setCommentText] = useState({});
  const [commentMsg, setCommentMsg] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadPosts() {
    try {
      const res = await api.get('/posts');
      setPosts(res.data.data || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!content.trim()) return;
    try {
      const res = await api.post('/posts', { content });
      const newPost = res.data.data;
      setPosts([newPost, ...posts]);
      setContent('');
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleLike(postId) {
    try {
      const res = await api.post(`/posts/${postId}/like`);
      const updated = res.data.data;
      setPosts(
        posts.map((p) =>
          p._id === postId ? { ...p, likes: updated.likes ?? p.likes } : p
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleComment(postId) {
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    try {
      await api.post(`/posts/${postId}/comments`, { text });
      setCommentText({ ...commentText, [postId]: '' });
      setCommentMsg({ ...commentMsg, [postId]: 'Comment added' });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function handleDelete(postId) {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(posts.filter((p) => p._id !== postId));
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Feed</h1>

      {error && (
        <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {user ? (
        <form onSubmit={handleCreate} className="card">
          <textarea
            className="input resize-none"
            rows="3"
            placeholder="What's happening on campus?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex justify-end mt-3">
            <button type="submit" className="btn-primary" disabled={!content.trim()}>
              Post
            </button>
          </div>
        </form>
      ) : (
        <p className="card text-sm text-gray-600">
          <Link to="/login" className="text-[#4F46E5] font-medium">
            Login to post
          </Link>{' '}
          and join the conversation.
        </p>
      )}

      {loading && <p className="text-sm text-gray-500">Loading posts...</p>}

      {!loading && posts.length === 0 && (
        <p className="text-sm text-gray-500">No posts yet. Be the first to post!</p>
      )}

      {posts.map((post) => {
        const author = post.author || {};
        const isOwner = user && (user._id === author._id || user.username === author.username);
        const isAdmin = user && user.role === 'admin';
        return (
          <article key={post._id} className="card">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-sm">
                  {author.fullName || 'Unknown'}{' '}
                  <span className="text-gray-500 font-normal">@{author.username || ''}</span>
                </p>
                <p className="text-xs text-gray-400">
                  {post.createdAt ? new Date(post.createdAt).toLocaleString() : ''}
                </p>
              </div>
              {(isOwner || isAdmin) && (
                <button onClick={() => handleDelete(post._id)} className="btn-danger">
                  Delete
                </button>
              )}
            </div>

            <p className="text-gray-800 mt-3 whitespace-pre-wrap">{post.content}</p>

            <div className="flex items-center gap-4 mt-3">
              <button
                onClick={() => handleLike(post._id)}
                className="text-sm text-gray-600 hover:text-[#4F46E5]"
              >
                Like ({Array.isArray(post.likes) ? post.likes.length : post.likes || 0})
              </button>
              <span className="text-sm text-gray-500">
                {Array.isArray(post.comments) ? post.comments.length : 0} comments
              </span>
            </div>

            {user && (
              <div className="flex gap-2 mt-3">
                <input
                  className="input"
                  placeholder="Write a comment..."
                  value={commentText[post._id] || ''}
                  onChange={(e) =>
                    setCommentText({ ...commentText, [post._id]: e.target.value })
                  }
                />
                <button onClick={() => handleComment(post._id)} className="btn-secondary text-sm shrink-0">
                  Comment
                </button>
              </div>
            )}
            {commentMsg[post._id] && (
              <p className="text-xs text-green-600 mt-2">{commentMsg[post._id]}</p>
            )}
          </article>
        );
      })}
    </div>
  );
}
