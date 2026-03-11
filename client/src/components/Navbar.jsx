import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PenTool, LogOut, User, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  return (
    <header className={`navbar-header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={() => setMobileMenuOpen(false)}>
          <span className="logo-icon bg-gradient-brand"></span>
          <span className="text-gradient-primary" style={{ fontWeight: 700, fontSize: '1.25rem' }}>Inkwell</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="navbar-nav desktop-nav">
          <Link to="/" className="nav-link">Home</Link>
          
          {user ? (
            <div className="nav-actions">
                <Link to="/dashboard" className="btn btn-outline" style={{ padding: '0.4rem 0.8rem' }}>
                  <PenTool size={16} /> Write
                </Link>
              <div className="user-profile-btn glass-panel">
                <User size={16} />
                <span>{user.username}</span>
              </div>
              <button onClick={handleLogout} className="icon-btn" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="nav-actions">
              <Link to="/login" className="nav-link">Log In</Link>
              <Link to="/signup" className="btn btn-primary" style={{ padding: '0.5rem 1rem' }}>Sign Up</Link>
            </div>
          )}
        </nav>

        {/* Mobile Nav Toggle */}
        <button 
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu animate-fade-in glass-panel">
          <div className="container">
            <nav className="mobile-nav-list">
              <Link to="/" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              
              {user ? (
                <>
                  <div className="mobile-user-info">
                    <User size={16} /> Logged in as: <strong className="text-gradient-primary">{user.username}</strong>
                  </div>
                    <Link to="/dashboard" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                      ✍️ Dashboard / Write
                    </Link>
                  <button onClick={handleLogout} className="mobile-nav-link text-left text-danger" style={{color: '#ef4444'}}>
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Log In</Link>
                  <Link to="/signup" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
                </>
              )}
            </nav>
          </div>
        </div>
      )}

      <style>{`
        .navbar-header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 50;
          transition: all 0.3s ease;
          padding: 1.5rem 0;
        }

        .navbar-header.scrolled {
          background: rgba(13, 13, 18, 0.85);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border-color);
          padding: 1rem 0;
        }

        .navbar-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .logo-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
        }

        .desktop-nav {
          display: none;
        }

        @media (min-width: 768px) {
          .desktop-nav {
            display: flex;
            align-items: center;
            gap: 2rem;
          }
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .nav-link {
          font-weight: 500;
          color: var(--text-muted);
        }
        
        .nav-link:hover {
          color: var(--text-main);
        }

        .user-profile-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.8rem;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
        }

        .icon-btn {
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.5rem;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .icon-btn:hover {
          color: var(--text-main);
          background: var(--surface-hover);
        }

        .mobile-menu-btn {
          color: var(--text-main);
          display: block;
        }

        @media (min-width: 768px) {
          .mobile-menu-btn {
            display: none;
          }
        }

        .mobile-menu {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          padding: 1rem 0;
          border-radius: 0 0 var(--radius-lg) var(--radius-lg);
          border-top: none;
        }

        .mobile-nav-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .mobile-nav-link {
          display: block;
          padding: 1rem;
          border-radius: var(--radius-sm);
          color: var(--text-main);
          font-weight: 500;
          transition: background 0.2s;
        }

        .mobile-nav-link:hover {
          background: var(--surface-hover);
        }

        .mobile-user-info {
          padding: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
          margin: 0.5rem 0;
        }
      `}</style>
    </header>
  );
};

export default Navbar;
