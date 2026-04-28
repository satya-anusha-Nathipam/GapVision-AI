/**
 * History Component
 * Displays past detected incidents from the live feed.
 */

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLiveFeed } from '../hooks/useLiveFeed'

function History() {
  const { history, clearHistory } = useLiveFeed()

  if (history.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
          <h3 style={{ marginBottom: '0.5rem' }}>No History Yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>
            Incidents detected by the live monitor will appear here automatically.
          </p>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
    >
      {/* Header */}
      <div
        className="glass-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-primary)', marginBottom: '0.25rem' }}>
            📊 Incident History
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {history.length} incident{history.length > 1 ? 's' : ''} recorded
          </p>
        </div>
        <button
          className="btn btn-outline"
          onClick={clearHistory}
          style={{ fontSize: '0.8rem', padding: '0.4rem 1rem' }}
        >
          Clear History
        </button>
      </div>

      {/* Incident List */}
      <AnimatePresence>
        {history.map((inc, i) => (
          <motion.div
            key={inc.id || i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem',
              borderLeft: '4px solid ' + (inc.status === 'active' ? 'var(--danger)' : 'var(--success)'),
            }}
          >
            {/* Top Row */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
              }}
            >
              <div>
                <h4 style={{ marginBottom: '0.15rem', fontSize: '1rem' }}>
                  {inc.title || 'Unknown Incident'}
                </h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem' }}>
                  {inc.location || 'Unknown Location'}
                </p>
              </div>
              <span
                style={{
                  padding: '0.25rem 0.75rem',
                  borderRadius: '20px',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  background: inc.status === 'active' ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
                  color: inc.status === 'active' ? 'var(--danger)' : 'var(--success)',
                }}
              >
                {inc.status === 'active' ? 'ACTIVE' : 'RESOLVED'}
              </span>
            </div>

            {/* Stats Row */}
            {inc.stats && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                  gap: '0.5rem',
                  fontSize: '0.8rem',
                }}
              >
                <div
                  style={{
                    padding: '0.5rem',
                    background: 'var(--bg-glass)',
                    borderRadius: '6px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                    {inc.stats.totalEntries}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Entries</div>
                </div>

                <div
                  style={{
                    padding: '0.5rem',
                    background: 'var(--bg-glass)',
                    borderRadius: '6px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--success)' }}>
                    {inc.stats.totalExits}
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Exits</div>
                </div>

                <div
                  style={{
                    padding: '0.5rem',
                    background: 'var(--bg-glass)',
                    borderRadius: '6px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontWeight: 700, color: 'var(--danger)' }}>
                    {inc.stats.anomalyRate}%
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Anomaly</div>
                </div>

                {inc.suspectCount > 0 && (
                  <div
                    style={{
                      padding: '0.5rem',
                      background: 'var(--bg-glass)',
                      borderRadius: '6px',
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontWeight: 700, color: 'var(--warning)' }}>
                      {inc.suspectCount}
                    </div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                      Suspect{inc.suspectCount > 1 ? 's' : ''}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Meta */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '0.5rem',
              }}
            >
              <span>
                {inc.createdAt
                  ? new Date(inc.createdAt).toLocaleString()
                  : 'Unknown time'}
              </span>
              {inc.topConfidence > 0 && (
                <span>Top Confidence: {inc.topConfidence}%</span>
              )}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

export default History
