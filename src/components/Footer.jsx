/**
 * Footer Component
 * ----------------
 * Simple footer with project info and SDG alignment badges.
 */

import React from 'react'

function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-color)',
      padding: '2rem 0',
      marginTop: 'auto',
      background: 'var(--bg-secondary)'
    }}>
      <div className="container" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '1rem',
        textAlign: 'center'
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Smart Blind Spot Road Incident Detection System
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            background: 'rgba(56, 189, 248, 0.1)',
            color: 'var(--accent-primary)',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: '1px solid var(--border-color)'
          }}>
            SDG 3: Good Health
          </span>
          <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            background: 'rgba(129, 140, 248, 0.1)',
            color: 'var(--accent-secondary)',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: '1px solid var(--border-color)'
          }}>
            SDG 9: Innovation
          </span>
          <span style={{
            padding: '0.25rem 0.75rem',
            borderRadius: '20px',
            background: 'rgba(34, 197, 94, 0.1)',
            color: 'var(--success)',
            fontSize: '0.75rem',
            fontWeight: 600,
            border: '1px solid var(--border-color)'
          }}>
            SDG 11: Sustainable Cities
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Built for Google Solution Challenge
        </p>
      </div>
    </footer>
  )
}

export default Footer

