import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, PlusCircle, Edit3, Trash2 } from 'lucide-react';

const Dashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const editingId = searchParams.get('edit');

  const [activeTab, setActiveTab] = useState(editingId ? 'write' : 'manage');
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchUserPosts();
  }, [user]);

  useEffect(() => {
    if (editingId) {
      setActiveTab('write');
      loadPostForEditing(editingId);
    } else {
      resetForm();
    }
  }, [editingId]);

  const fetchUserPosts = async () => {
    setLoading(true);
    try {
      // Assuming GET /api/posts handles all posts, we filter on client 
      // or optionally build a GET /api/posts/me endpoint.
      // For now, we will fetch all and filter since we have a small dataset,
      // but standard practice entails a custom endpoint.
      const res = await api.get('/posts?limit=100');
      const filtered = user.role === 'admin' 
        ? res.data.posts 
        : res.data.posts.filter(p => p.author?._id === user._id);
      
      setUserPosts(filtered);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadPostForEditing = async (id) => {
    try {
      const { data } = await api.get(`/posts/${id}`);
      setTitle(data.title);
      setContent(data.content);
      setCategory(data.category);
      setTags(data.tags ? data.tags.join(', ') : '');
      setCoverImage(data.coverImage || '');
    } catch (err) {
      console.error('Failed to load post for editing', err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('');
    setTags('');
    setCoverImage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content || !category) return alert('Title, content, and category are required.');

    setIsSubmitting(true);
    const postData = {
      title,
      content,
      category,
      tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
      coverImage
    };

    try {
      if (editingId) {
        await api.put(`/posts/${editingId}`, postData);
        alert('Post updated successfully!');
        navigate('/dashboard'); // Clear the edit query param
      } else {
        await api.post('/posts', postData);
        alert('Post created successfully!');
        resetForm();
      }
      fetchUserPosts();
      setActiveTab('manage');
    } catch (err) {
      console.error(err);
      alert('Failed to save post.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${id}`);
        fetchUserPosts();
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="dashboard-container">
      <div className="container">
        <div className="dashboard-header">
          <h1 className="text-gradient">Creator Dashboard</h1>
          <p className="text-muted">Manage your content and write new stories.</p>
        </div>

        <div className="dashboard-layout">
          {/* Sidebar */}
          <aside className="dashboard-sidebar glass-panel">
            <nav className="dashboard-nav">
              <button 
                className={`dashboard-nav-item ${activeTab === 'manage' ? 'active' : ''}`}
                onClick={() => { setActiveTab('manage'); navigate('/dashboard'); }}
              >
                <LayoutDashboard size={18} />
                Manage Posts
              </button>
              <button 
                className={`dashboard-nav-item ${activeTab === 'write' ? 'active' : ''}`}
                onClick={() => { setActiveTab('write'); navigate('/dashboard'); }}
              >
                <PlusCircle size={18} />
                {editingId ? 'Edit Post' : 'Write New Post'}
              </button>
            </nav>
            
            <div className="author-stats">
              <div className="stat-box">
                <span className="stat-value">{userPosts.length}</span>
                <span className="stat-label">Published</span>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="dashboard-main glass-panel fade-in-up">
            
            {/* MANAGE TAB */}
            {activeTab === 'manage' && (
              <div className="manage-section">
                <h2 style={{ marginBottom: '1.5rem' }}>Your Posts</h2>
                {loading ? (
                  <div>Loading posts...</div>
                ) : userPosts.length === 0 ? (
                  <div className="text-muted">You haven't written any posts yet.</div>
                ) : (
                  <div className="post-list">
                    {userPosts.map(post => (
                      <div key={post._id} className="dashboard-post-item">
                        <div className="post-item-info">
                          <h4>{post.title}</h4>
                          <span className="text-muted text-sm">{new Date(post.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="post-item-actions">
                          <button onClick={() => navigate(`/dashboard?edit=${post._id}`)} className="action-btn edit" title="Edit">
                            <Edit3 size={16} />
                          </button>
                          <button onClick={() => handleDelete(post._id)} className="action-btn delete" title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* WRITE/EDIT TAB */}
            {activeTab === 'write' && (
              <div className="write-section">
                <h2 style={{ marginBottom: '1.5rem' }}>{editingId ? 'Edit Post' : 'Create New Post'}</h2>
                <form onSubmit={handleSubmit} className="write-form">
                  <div className="input-group">
                    <label>Title <span style={{color: 'var(--secondary-color)'}}>*</span></label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={title} 
                      onChange={e => setTitle(e.target.value)} 
                      placeholder="An inspiring catchphrase..."
                      required
                    />
                  </div>
                  
                  <div className="form-row">
                    <div className="input-group flex-1">
                      <label>Category <span style={{color: 'var(--secondary-color)'}}>*</span></label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={category} 
                        onChange={e => setCategory(e.target.value)} 
                        placeholder="Technology, Lifestyle, etc."
                        required
                      />
                    </div>
                    <div className="input-group flex-1">
                      <label>Tags (comma separated)</label>
                      <input 
                        type="text" 
                        className="input-field" 
                        value={tags} 
                        onChange={e => setTags(e.target.value)} 
                        placeholder="react, web, design"
                      />
                    </div>
                  </div>

                  <div className="input-group">
                    <label>Cover Image URL</label>
                    <input 
                      type="url" 
                      className="input-field" 
                      value={coverImage} 
                      onChange={e => setCoverImage(e.target.value)} 
                      placeholder="https://images.unsplash.com/..."
                    />
                  </div>

                  <div className="input-group">
                    <label>Content <span style={{color: 'var(--secondary-color)'}}>*</span></label>
                    <textarea 
                      className="input-field content-editor" 
                      value={content} 
                      onChange={e => setContent(e.target.value)} 
                      placeholder="Write your beautiful story here... (Markdown supported visually in your mind :))"
                      required
                    />
                  </div>

                  <div className="form-actions">
                    <button type="button" className="btn btn-outline" onClick={() => { setActiveTab('manage'); navigate('/dashboard'); }}>
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                      {isSubmitting ? 'Publishing...' : (editingId ? 'Update Post' : 'Publish Post')}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        .dashboard-container {
          padding-top: 6rem;
          padding-bottom: 4rem;
        }

        .dashboard-header {
          margin-bottom: 2rem;
        }

        .dashboard-layout {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .dashboard-layout {
            grid-template-columns: 1fr;
          }
        }

        .dashboard-sidebar {
          padding: 1.5rem;
          height: fit-content;
        }

        .dashboard-nav {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .dashboard-nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.85rem 1rem;
          color: var(--text-muted);
          border-radius: var(--radius-sm);
          font-weight: 500;
          transition: all 0.2s ease;
          width: 100%;
          text-align: left;
        }

        .dashboard-nav-item:hover {
          background: var(--surface-hover);
          color: var(--text-main);
        }

        .dashboard-nav-item.active {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary-hover);
          border-left: 3px solid var(--primary-color);
        }

        .author-stats {
          margin-top: 2rem;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-color);
        }

        .stat-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          background: rgba(0, 0, 0, 0.2);
          padding: 1rem;
          border-radius: var(--radius-sm);
        }

        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-main);
        }

        .stat-label {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .dashboard-main {
          padding: 2rem;
        }

        /* Post List in Manage Tab */
        .dashboard-post-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: rgba(0, 0, 0, 0.1);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          margin-bottom: 1rem;
          transition: transform 0.2s;
        }

        .dashboard-post-item:hover {
          background: rgba(0, 0, 0, 0.2);
          transform: translateX(4px);
        }

        .post-item-info h4 {
          margin-bottom: 0.2rem;
        }

        .text-sm {
          font-size: 0.85rem;
        }

        .post-item-actions {
          display: flex;
          gap: 0.5rem;
        }

        .action-btn {
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          color: var(--text-muted);
        }

        .action-btn.edit:hover {
          color: var(--primary-hover);
          background: rgba(99, 102, 241, 0.1);
        }

        .action-btn.delete:hover {
          color: #ef4444;
          background: rgba(239, 68, 68, 0.1);
        }

        /* Form Layout */
        .form-row {
          display: flex;
          gap: 1.5rem;
        }

        .flex-1 {
          flex: 1;
        }

        @media (max-width: 640px) {
          .form-row {
            flex-direction: column;
            gap: 0;
          }
        }

        .content-editor {
          min-height: 250px;
          resize: vertical;
          font-family: inherit;
          line-height: 1.6;
        }

        .form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 2rem;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
