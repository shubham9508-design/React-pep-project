import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { TwitterShareButton, LinkedinShareButton, FacebookShareButton, TwitterIcon, LinkedinIcon, FacebookIcon } from 'react-share';
import { motion } from 'framer-motion';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, ArrowLeft, Trash2, Edit, Heart, Share2 } from 'lucide-react';

const PostDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Like State
  const [likes, setLikes] = useState([]);
  const [isLiking, setIsLiking] = useState(false);

  // Comments State
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    const fetchPostAndComments = async () => {
      setLoading(true);
      try {
        const [postRes, commentsRes] = await Promise.all([
          api.get(`/posts/${id}`),
          api.get(`/comments/post/${id}`)
        ]);
        setPost(postRes.data);
        setLikes(postRes.data.likes || []);
        setComments(commentsRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load post. It may have been deleted.');
      } finally {
        setLoading(false);
      }
    };

    fetchPostAndComments();
  }, [id]);

  const handleDeletePost = async () => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await api.delete(`/posts/${id}`);
        navigate('/');
      } catch (err) {
        console.error('Delete failed', err);
        alert('Failed to delete post.');
      }
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      alert("Please log in to like this post!");
      return;
    }
    
    setIsLiking(true);
    try {
      const res = await api.put(`/posts/${id}/like`);
      setLikes(res.data);
    } catch (err) {
      console.error('Like failed', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const res = await api.post(`/comments/post/${id}`, { content: newComment });
      setComments([res.data, ...comments]); // Prepend new comment
      setNewComment('');
    } catch (err) {
      console.error(err);
      alert('Failed to post comment. Ensure you are logged in.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (window.confirm('Delete this comment?')) {
      try {
        await api.delete(`/comments/${commentId}`);
        setComments(comments.filter(c => c._id !== commentId));
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) return <div className="container" style={{paddingTop: '8rem', textAlign: 'center'}}>Loading post...</div>;
  if (error) return <div className="container" style={{paddingTop: '8rem', textAlign: 'center', color: '#ef4444'}}>{error}</div>;
  if (!post) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString(undefined, { 
      year: 'numeric', month: 'long', day: 'numeric' 
    });
  };

  // Check if current user can edit/delete this post
  const canModifyPost = user && (user.role === 'admin' || user._id === post.author._id);

  return (
    <article className="post-detail-container">
      {/* Article Header */}
      <header className="article-header">
        <div className="container" style={{ maxWidth: '800px' }}>
          <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to feed</Link>
          
          <div className="article-meta-top">
            <span className="tag">{post.category}</span>
            {canModifyPost && (
              <div className="action-buttons">
                {/* Note: Edit implies a route we haven't built yet, could be /edit/:id or dashboard */}
                <Link to={`/dashboard?edit=${post._id}`} className="btn-icon"><Edit size={16}/></Link>
                <button onClick={handleDeletePost} className="btn-icon danger"><Trash2 size={16}/></button>
              </div>
            )}
          </div>
          
          <h1 className="article-title">{post.title}</h1>
          
          <div className="article-meta-bottom">
            <div className="author-info">
              <div className="author-avatar"><User size={20} /></div>
              <div>
                <p className="author-name">{post.author?.username}</p>
                <p className="post-date"><Calendar size={14}/> {formatDate(post.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Image if exists */}
      {post.coverImage && (
        <div className="article-hero-image">
          <img src={post.coverImage} alt={post.title} className="hero-img" />
        </div>
      )}

      {/* Article Body */}
      <div className="container article-content-wrapper fade-in-up">
        
        {/* Actions Bar (Likes and Shares) */}
        <div className="interaction-bar glass-panel mb-4 flex justify-between">
            <div className="likes-section">
               <motion.button 
                 whileTap={{ scale: 0.9 }}
                 onClick={handleToggleLike}
                 disabled={isLiking}
                 className={`btn-like ${user && likes.includes(user._id) ? 'active' : ''}`}
               >
                 <Heart size={20} className={user && likes.includes(user._id) ? 'fill-current' : ''} />
                 <span>{likes.length} {likes.length === 1 ? 'Like' : 'Likes'}</span>
               </motion.button>
            </div>
            
            <div className="share-section">
               <span className="share-text"><Share2 size={16}/> Share:</span>
               <div className="share-buttons">
                 <TwitterShareButton url={window.location.href} title={post.title}>
                   <TwitterIcon size={32} round />
                 </TwitterShareButton>
                 <LinkedinShareButton url={window.location.href} title={post.title}>
                   <LinkedinIcon size={32} round />
                 </LinkedinShareButton>
                 <FacebookShareButton url={window.location.href} quote={post.title}>
                   <FacebookIcon size={32} round />
                 </FacebookShareButton>
               </div>
            </div>
        </div>

        <div className="article-body markdown-content">
          <ReactMarkdown>{post.content}</ReactMarkdown>
          
          {post.tags && post.tags.length > 0 && (
             <div className="tags-container">
               {post.tags.map((tag, idx) => (
                 <span key={idx} className="hashtag">#{tag.trim()}</span>
               ))}
             </div>
          )}
        </div>

        {/* Comment Section Segment */}
        <section className="comments-section glass-panel">
          <h3>Comments ({comments.length})</h3>
          
          {user ? (
            <form onSubmit={handleCommentSubmit} className="comment-form">
              <textarea
                className="input-field comment-input"
                placeholder="Share your thoughts..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows="3"
              ></textarea>
              <div className="comment-actions">
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submittingComment || !newComment.trim()}
                >
                  {submittingComment ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="login-prompt">
              <p>Please <Link to="/login" className="text-gradient-primary">log in</Link> to join the discussion.</p>
            </div>
          )}

          <div className="comments-list">
            {comments.map((comment) => (
              <div key={comment._id} className="comment-item">
                <div className="comment-header">
                  <span className="comment-author">@{comment.author?.username}</span>
                  <span className="comment-date">{new Date(comment.createdAt).toLocaleDateString()}</span>
                  {(user && (user.role === 'admin' || user._id === comment.author._id)) && (
                    <button 
                      onClick={() => handleDeleteComment(comment._id)}
                      className="delete-comment-btn"
                      title="Delete Comment"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="comment-content">{comment.content}</p>
              </div>
            ))}
            {comments.length === 0 && <p className="no-comments">No comments yet. Be the first!</p>}
          </div>
        </section>
      </div>

      <style>{`
        .post-detail-container {
          padding-top: 5rem;
          padding-bottom: 5rem;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-muted);
          margin-bottom: 2rem;
          font-weight: 500;
          transition: transform 0.2s ease;
        }

        .back-link:hover {
          color: var(--text-main);
          transform: translateX(-4px);
        }

        .article-meta-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .tag {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary-hover);
          padding: 0.3rem 0.8rem;
          border-radius: 20px;
          font-weight: 500;
          font-size: 0.85rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .btn-icon {
          background: var(--surface-hover);
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          color: var(--text-main);
        }

        .btn-icon.danger:hover {
          background: rgba(239, 68, 68, 0.2);
          color: #ef4444;
        }

        .article-title {
          font-size: 3rem;
          line-height: 1.2;
          margin-bottom: 2rem;
          color: #fff;
        }

        @media (max-width: 768px) {
          .article-title {
            font-size: 2.2rem;
          }
        }

        .author-info {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .author-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .author-name {
          font-weight: 600;
          margin: 0;
        }

        .post-date {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.85rem;
          color: var(--text-muted);
          margin: 0;
        }

        .article-hero-image {
          width: 100%;
          max-width: 1000px;
          margin: 3rem auto;
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0,0,0,0.4);
        }

        .hero-img {
          width: 100%;
          display: block;
          max-height: 500px;
          object-fit: cover;
        }

        .article-content-wrapper {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .fade-in-up {
          animation: fadeInUp 0.6s ease forwards;
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .article-body {
          font-size: 1.15rem;
          line-height: 1.8;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 4rem;
        }

        /* React Markdown styles */
        .markdown-content p {
          margin-bottom: 1.5rem;
        }
        .markdown-content h1, .markdown-content h2, .markdown-content h3 {
          color: white;
          margin-top: 2.5rem;
          margin-bottom: 1rem;
          font-weight: 600;
        }
        .markdown-content h2 { font-size: 1.8rem; }
        .markdown-content h3 { font-size: 1.4rem; }
        .markdown-content a {
          color: var(--primary-color);
          text-decoration: underline;
        }
        .markdown-content ul, .markdown-content ol {
          margin-bottom: 1.5rem;
          padding-left: 2rem;
        }
        .markdown-content li {
          margin-bottom: 0.5rem;
        }
        .markdown-content blockquote {
          border-left: 4px solid var(--primary-color);
          padding-left: 1rem;
          color: var(--text-muted);
          font-style: italic;
          background: rgba(255,255,255,0.02);
          padding: 1rem;
          border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        }
        .markdown-content code {
          background: rgba(255,255,255,0.1);
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.9em;
        }
        .markdown-content pre {
          background: #1e1e1e;
          padding: 1.5rem;
          border-radius: var(--radius-md);
          overflow-x: auto;
          margin-bottom: 1.5rem;
        }
        .markdown-content pre code {
          background: none;
          padding: 0;
        }

        .tags-container {
          margin-top: 2rem;
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .hashtag {
          color: var(--secondary-color);
          font-weight: 500;
        }

        /* Comments Styling */
        .comments-section {
          padding: 2rem;
          border-radius: var(--radius-lg);
        }

        .comment-form {
          margin: 1.5rem 0 2rem;
        }

        .comment-input {
          width: 100%;
          resize: vertical;
          margin-bottom: 1rem;
        }

        .comment-actions {
          display: flex;
          justify-content: flex-end;
        }

        .login-prompt {
          background: rgba(99, 102, 241, 0.1);
          padding: 1.5rem;
          border-radius: var(--radius-sm);
          text-align: center;
          margin: 1.5rem 0 2rem;
        }

        .comment-item {
          padding: 1.5rem 0;
          border-bottom: 1px solid var(--border-color);
        }

        .comment-item:last-child {
          border-bottom: none;
        }

        .comment-header {
          display: flex;
          align-items: center;
          margin-bottom: 0.5rem;
          gap: 1rem;
        }

        .comment-author {
          font-weight: 600;
          color: var(--primary-hover);
        }

        .comment-date {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .delete-comment-btn {
          margin-left: auto;
          color: var(--text-muted);
        }

        .delete-comment-btn:hover {
          color: #ef4444;
        }

        .comment-content {
          margin: 0;
          color: var(--text-main);
        }

        .no-comments {
          text-align: center;
          color: var(--text-muted);
          padding: 2rem 0;
        }

        /* Interaction Bar Styling */
        .interaction-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 1.5rem;
          margin-bottom: 2.5rem;
          border-radius: var(--radius-md);
        }
        
        .flex { display: flex; }
        .justify-between { justify-content: space-between; }
        .mb-4 { margin-bottom: 1rem; }

        .btn-like {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: transparent;
          border: 1px solid var(--border-color);
          color: var(--text-main);
          padding: 0.5rem 1rem;
          border-radius: 50px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .btn-like:hover {
          border-color: #ef4444;
          color: #ef4444;
        }

        .btn-like.active {
          background: rgba(239, 68, 68, 0.1);
          border-color: #ef4444;
          color: #ef4444;
        }

        .fill-current {
          fill: currentColor;
        }

        .share-section {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .share-text {
          color: var(--text-muted);
          font-size: 0.9rem;
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .share-buttons {
          display: flex;
          gap: 0.5rem;
        }
        
        .share-buttons button {
          transition: transform 0.2s ease;
        }
        
        .share-buttons button:hover {
          transform: translateY(-2px);
        }
      `}</style>
    </article>
  );
};

export default PostDetails;
