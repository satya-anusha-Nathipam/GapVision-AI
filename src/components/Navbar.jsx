/**
 * Navbar Component
 * ----------------
 * Responsive navigation bar with user authentication state.
 * Shows different links based on whether user is logged in.
 * Includes futuristic glassmorphism design.
 */

import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

function Navbar({ user, logout }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = async () => {
    if (logout) {
      await logout()
    }
    navigate('/')
  }

  return (
    <nav className="navbar" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      background: 'rgba(11, 17, 32, 0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border-color)',
      padding: '0.75rem 0'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Logo */}
        <Link to="/" className="logo" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontFamily: 'var(--font-display)',
          fontSize: '1.25rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          textDecoration: 'none'
        }}>
          <span style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.1rem'
          }}>
            🛡️
          </span>
          BlindSpot AI
        </Link>

        {/* Desktop Nav */}
        <div className="nav-links" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem'
        }}>
          {user ? (
            <>
              <Link to="/dashboard" className="nav-link">Dashboard</Link>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {user.email}
              </span>
              <button 
                className="btn btn-outline" 
                onClick={handleLogout}
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/" className="nav-link">Home</Link>
              <Link to="/login" className="btn btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}>
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="mobile-menu-btn" 
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '1.5rem',
            cursor: 'pointer'
          }}
        >
          ☰
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mobile-menu"
            style={{
              display: 'none',
              padding: '1rem',
              borderTop: '1px solid var(--border-color)',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <span style={{ color: 'var(--text-secondary)' }}>{user.email}</span>
                <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
              </>
            ) : (
              <>
                <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
                <Link to="/login" onClick={() => setMenuOpen(false)}>Login</Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .nav-link {
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.95rem;
          transition: color var(--transition-fast);
        }
        .nav-link:hover {
          color: var(--accent-primary);
        }
        @media (max-width: 768px) {
          .nav-links { display: none !important; }
          .mobile-menu-btn { display: block !important; }
          .mobile-menu { display: flex !important; }
        }
      `}</style>
    </nav>
  )
}

export default Navbar
