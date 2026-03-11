import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../utils/api';
import { Search, Calendar, ChevronRight, Heart } from 'lucide-react';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = ['All', 'Technology', 'Design', 'Lifestyle', 'Coding', 'Business'];

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        let url = `/posts?search=${debouncedSearch}`;
        if (selectedCategory && selectedCategory !== 'All') {
          url += `&category=${selectedCategory}`;
        }
        const res = await api.get(url);
        setPosts(res.data.posts);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [debouncedSearch, selectedCategory]);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content animate-fade-in">
          <h1 className="hero-title text-gradient">Explore New Ideas</h1>
          <p className="hero-subtitle text-muted">A minimal space to share and discover modern thoughts.</p>
          
          <div className="search-bar-wrapper glass-panel">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              placeholder="Search posts by title or content..." 
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Categories Bar */}
      <section className="categories-section container animate-fade-in">
        <ul className="categories-list">
          {categories.map((cat, idx) => (
             <motion.li 
                key={cat}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
              >
                <button 
                  className={`category-btn ${selectedCategory === cat || (cat === 'All' && !selectedCategory) ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat === 'All' ? '' : cat)}
                >
                  {cat}
                </button>
             </motion.li>
          ))}
        </ul>
      </section>

      {/* Feed Section */}
      <section className="feed-section container">
        <div className="section-header">
          <h2>{debouncedSearch || selectedCategory ? 'Search Results' : 'Latest Posts'}</h2>
        </div>

        {loading ? (
          <div className="loading-state">Loading amazing content...</div>
        ) : posts.length === 0 ? (
          <div className="empty-state glass-panel">
            <p>No posts found matching your criteria.</p>
          </div>
        ) : (
          <motion.div 
            className="post-grid"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 }
              }
            }}
          >
            {posts.map((post) => (
              <motion.article 
                key={post._id} 
                className="post-card glass-panel"
                variants={{
                  hidden: { opacity: 0, y: 30 },
                  visible: { opacity: 1, y: 0 }
                }}
                whileHover={{ y: -5, boxShadow: "0 12px 40px rgba(0, 0, 0, 0.3)" }}
              >
                {post.coverImage && (
                  <div className="post-card-image" style={{ backgroundImage: `url(${post.coverImage})` }}></div>
                )}
                <div className="post-card-content">
                  <div className="post-meta">
                    <span className="post-category tag">{post.category}</span>
                    <span className="post-date"><Calendar size={14}/> {formatDate(post.createdAt)}</span>
                  </div>
                  <h3 className="post-title">
                    <Link to={`/post/${post._id}`}>{post.title}</Link>
                  </h3>
                  <p className="post-excerpt">
                    {post.content.length > 120 ? post.content.substring(0, 120) + '...' : post.content}
                  </p>
                  <div className="post-footer">
                    <span className="post-author">
                      By <strong className="text-gradient-primary">{post.author?.username}</strong>
                    </span>
                    <div className="post-actions">
                      {post.likes && (
                         <span className="post-likes text-muted"><Heart size={14} className="like-icon"/> {post.likes.length}</span>
                      )}
                      <Link to={`/post/${post._id}`} className="read-more-btn">
                        Read <ChevronRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </section>

      <style>{`
        .home-container {
          padding-top: 5rem;
        }

        .hero-section {
          padding: 4rem 0 3rem;
          text-align: center;
        }

        .hero-title {
          font-size: 3.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
          line-height: 1.2;
        }

        .hero-subtitle {
          font-size: 1.2rem;
          margin-bottom: 2.5rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .search-bar-wrapper {
          display: flex;
          align-items: center;
          max-width: 500px;
          margin: 0 auto;
          padding: 0.5rem 1rem;
          border-radius: 50px;
        }

        .search-icon {
          color: var(--text-muted);
          margin-right: 0.5rem;
        }

        .search-input {
          flex: 1;
          background: transparent;
          border: none;
          color: var(--text-main);
          font-size: 1rem;
          outline: none;
          font-family: inherit;
        }

        .feed-section {
          padding: 2rem 2rem 5rem;
        }

        .section-header {
          margin-bottom: 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .post-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 2rem;
        }

        .post-card {
          display: flex;
          flex-direction: column;
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
          height: 100%;
        }

        .post-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
        }

        .post-card-image {
          height: 180px;
          background-size: cover;
          background-position: center;
          border-bottom: 1px solid var(--border-color);
        }

        .post-card-content {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .post-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
          font-size: 0.85rem;
        }

        .tag {
          background: rgba(99, 102, 241, 0.15);
          color: var(--primary-hover);
          padding: 0.2rem 0.6rem;
          border-radius: 20px;
          font-weight: 500;
        }

        .post-date {
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 0.3rem;
        }

        .post-title {
          font-size: 1.35rem;
          margin-bottom: 0.75rem;
          line-height: 1.4;
        }

        .post-excerpt {
          color: var(--text-muted);
          margin-bottom: 1.5rem;
          flex: 1;
        }

        .post-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--border-color);
          padding-top: 1rem;
          margin-top: auto;
        }

        .post-author {
          font-size: 0.9rem;
          color: var(--text-muted);
        }
        
        .post-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .post-likes {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.85rem;
        }
        
        .like-icon {
          color: var(--primary-color);
        }

        .read-more-btn {
          display: flex;
          align-items: center;
          gap: 0.2rem;
          color: var(--text-main);
          font-weight: 500;
          font-size: 0.9rem;
        }

        .read-more-btn:hover {
          color: var(--primary-color);
        }
        
        .loading-state, .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: var(--text-muted);
        }
        
        .categories-section {
          margin-bottom: 2rem;
        }
        
        .categories-list {
          list-style: none;
          padding: 0;
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          justify-content: center;
        }
        
        .category-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-muted);
          padding: 0.5rem 1.25rem;
          border-radius: 50px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          transition: all 0.2s ease;
        }
        
        .category-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: var(--text-main);
        }
        
        .category-btn.active {
          background: var(--primary-color);
          border-color: var(--primary-color);
          color: white;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
        }
      `}</style>
    </div>
  );
};

export default Home;
