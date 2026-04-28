/**
 * LiveMonitor Component
 * ---------------------
 * Real-time CCTV monitoring dashboard with simulated camera feeds.
 * Auto-runs simulation — no manual interaction required.
 */

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLiveFeed } from '../hooks/useLiveFeed'

function LiveMonitor() {
  const {
    status,
    entriesA,
    exitsB,
    feedLog,
    stats,
    location,
    controls,
    runAnalysis
  } = useLiveFeed()

  const [clock, setClock] = useState(new Date())

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Auto-start simulation on mount
  useEffect(() => {
    if (status === 'stopped') {
      controls.start()
    }
  }, [status, controls])

  const isRunning = status === 'running'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
    >
      {/* Header Bar */}
      <div className="glass-card" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '1rem 1.5rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span className={`recording-dot ${isRunning ? 'recording' : ''}`} />
            <span style={{
              fontWeight: 700,
              fontSize: '0.85rem',
              color: isRunning ? 'var(--danger)' : 'var(--text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.1em'
            }}>
              {isRunning ? '● LIVE' : '○ OFFLINE'}
            </span>
          </div>
          <h3 style={{ fontSize: '1.1rem', margin: 0 }}>{location}</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700 }}>
            {clock.toLocaleTimeString('en-US', { hour12: false })}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
            {clock.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Camera Feeds */}
      <div className="grid-dashboard">
        <CameraFeed
          label="CAM-A  ENTRY"
          cameraId="CAM-A-001"
          events={entriesA}
          color="var(--success)"
        />
        <CameraFeed
          label="CAM-B  EXIT"
          cameraId="CAM-B-001"
          events={exitsB}
          color="var(--accent-primary)"
        />
      </div>

      {/* Stats Row */}
      <div className="grid-dashboard" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { label: 'Scanned', value: stats.totalScanned, color: 'var(--accent-primary)', icon: '📷' },
          { label: 'Anomalies', value: stats.anomaliesDetected, color: 'var(--danger)', icon: '⚠️' },
          { label: 'Active Alerts', value: stats.activeAlerts, color: 'var(--warning)', icon: '🚨' },
          { label: 'Pending Exits', value: entriesA.length - exitsB.length, color: 'var(--text-secondary)', icon: '⏳' }
        ].map((s, i) => (
          <div key={i} className="glass-card" style={{ textAlign: 'center', padding: '1.25rem' }}>
            <div style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{s.icon}</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: s.color }}>{s.value}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Live Activity Log */}
      <div className="glass-card" style={{ maxHeight: '320px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)' }}>
          <h4 style={{ margin: 0, color: 'var(--accent-primary)', fontSize: '0.95rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Live Activity Stream
          </h4>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{feedLog.length} events</span>
        </div>
        <div style={{ overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.82rem', fontFamily: 'monospace' }}>
          <AnimatePresence initial={false}>
            {feedLog.length === 0 && (
              <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                Waiting for simulation to start...
              </div>
            )}
            {feedLog.map((entry, idx) => (
              <motion.div
                key={`${entry.id}-${idx}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.35rem 0.5rem',
                  borderRadius: '4px',
                  background: entry.type === 'entry'
                    ? 'rgba(34,197,94,0.06)'
                    : 'rgba(56,189,248,0.06)',
                  borderLeft: `3px solid ${entry.type === 'entry' ? 'var(--success)' : 'var(--accent-primary)'}`,
                }}
              >
                <span style={{
                  width: '52px',
                  fontWeight: 700,
                  color: entry.type === 'entry' ? 'var(--success)' : 'var(--accent-primary)',
                  fontSize: '0.75rem'
                }}>
                  {entry.type === 'entry' ? '[A]' : '[B]'}
                </span>
                <span style={{ width: '80px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>{entry.time}</span>
                <span style={{ flex: 1, color: 'var(--text-primary)' }}>{entry.description}</span>
                <span style={{
                  padding: '0.15rem 0.5rem',
                  borderRadius: '4px',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  background: entry.anomalyType === 'missing'
                    ? 'rgba(239,68,68,0.15)'
                    : entry.anomalyType === 'delay'
                      ? 'rgba(245,158,11,0.15)'
                      : 'rgba(34,197,94,0.1)',
                  color: entry.anomalyType === 'missing'
                    ? 'var(--danger)'
                    : entry.anomalyType === 'delay'
                      ? 'var(--warning)'
                      : 'var(--success)'
                }}>
                  {entry.anomalyType === 'missing' ? 'MISSING' : entry.anomalyType === 'delay' ? 'DELAY' : 'OK'}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="glass-card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          className="btn btn-primary"
          onClick={isRunning ? controls.pause : controls.resume}
          style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
        >
          {isRunning ? '⏸ Pause' : '▶ Resume'}
        </button>
        <button
          className="btn btn-outline"
          onClick={controls.reset}
          style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
        >
          🔄 Reset
        </button>
        <button
          className="btn btn-outline"
          onClick={runAnalysis}
          style={{ fontSize: '0.85rem', padding: '0.5rem 1.25rem' }}
        >
          🔍 Run Analysis Now
        </button>
        <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Status: <strong style={{ color: 'var(--text-secondary)' }}>{status.toUpperCase()}</strong>
        </span>
      </div>
    </motion.div>
  )
}

// ─── Camera Feed Panel ──────────────────────────────────────

function CameraFeed({ label, cameraId, events, color }) {
  const [scanLine, setScanLine] = useState(0)

  useEffect(() => {
    const t = setInterval(() => {
      setScanLine(prev => (prev + 1) % 100)
    }, 50)
    return () => clearInterval(t)
  }, [])

  const latestEvent = events[events.length - 1]

  return (
    <div className="glass-card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
      {/* Header */}
      <div style={{
        padding: '0.75rem 1rem',
        background: 'rgba(0,0,0,0.3)',
        borderBottom: `2px solid ${color}`,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.85rem', color }}>
          {label}
        </span>
        <span style={{ fontFamily: 'monospace', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          {cameraId}
        </span>
      </div>

      {/* Simulated Camera View */}
      <div style={{
        position: 'relative',
        height: '180px',
        background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        {/* Scanlines */}
        <div className="scanlines" style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
          pointerEvents: 'none',
          zIndex: 2
        }} />

        {/* Moving scan bar */}
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          height: '2px',
          background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
          top: `${scanLine}%`,
          opacity: 0.6,
          zIndex: 3,
          transition: 'top 0.05s linear'
        }} />

        {/* Grid overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'linear-gradient(rgba(56,189,248,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.03) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          zIndex: 1
        }} />

        {/* Central detection overlay */}
        <div style={{
          position: 'absolute',
          width: '120px',
          height: '80px',
          border: `1px dashed ${color}`,
          borderRadius: '4px',
          opacity: 0.4,
          zIndex: 2,
          animation: 'pulse-glow 2s ease-in-out infinite'
        }}>
          <div style={{
            position: 'absolute',
            top: '-6px',
            left: '-6px',
            width: '12px',
            height: '12px',
            borderTop: `2px solid ${color}`,
            borderLeft: `2px solid ${color}`
          }} />
          <div style={{
            position: 'absolute',
            top: '-6px',
            right: '-6px',
            width: '12px',
            height: '12px',
            borderTop: `2px solid ${color}`,
            borderRight: `2px solid ${color}`
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-6px',
            left: '-6px',
            width: '12px',
            height: '12px',
            borderBottom: `2px solid ${color}`,
            borderLeft: `2px solid ${color}`
          }} />
          <div style={{
            position: 'absolute',
            bottom: '-6px',
            right: '-6px',
            width: '12px',
            height: '12px',
            borderBottom: `2px solid ${color}`,
            borderRight: `2px solid ${color}`
          }} />
        </div>

        {/* Latest detection text */}
        {latestEvent && (
          <motion.div
            key={latestEvent.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '12px',
              right: '12px',
              zIndex: 4,
              fontFamily: 'monospace',
              fontSize: '0.8rem',
              color
            }}
          >
            <div style={{ background: 'rgba(0,0,0,0.6)', padding: '0.4rem 0.6rem', borderRadius: '4px', display: 'inline-block' }}>
              <span style={{ color: 'var(--text-secondary)', fontSize: '0.7rem' }}>{latestEvent.time}</span>{' '}
              <strong>{latestEvent.description}</strong>
            </div>
          </motion.div>
        )}

        {/* Corner decorators */}
        <div style={{ position: 'absolute', top: '8px', left: '8px', fontSize: '0.65rem', color: 'var(--text-muted)', zIndex: 3, fontFamily: 'monospace' }}>
          REC [{events.length.toString().padStart(3, '0')}]
        </div>
        <div style={{ position: 'absolute', bottom: '8px', right: '8px', fontSize: '0.65rem', color: 'var(--text-muted)', zIndex: 3, fontFamily: 'monospace' }}>
          FPS: 30 | ISO: 800
        </div>
      </div>

      {/* Recent events list */}
      <div style={{ padding: '0.75rem', maxHeight: '130px', overflowY: 'auto' }}>
        {events.slice(-5).reverse().map(e => (
          <div key={e.id} style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            padding: '0.2rem 0',
            borderBottom: '1px solid var(--border-color)',
            color: 'var(--text-secondary)'
          }}>
            <span>{e.time}</span>
            <span style={{ color: 'var(--text-primary)' }}>{e.description}</span>
          </div>
        ))}
        {events.length === 0 && (
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textAlign: 'center', padding: '0.5rem' }}>
            No detections yet...
          </div>
        )}
      </div>
    </div>
  )
}

export default LiveMonitor

