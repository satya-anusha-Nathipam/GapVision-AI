/**
 * AIAnalysis Component — Live Auto-Analysis
 * -----------------------------------------
 * Automatically analyzes the current live feed buffer.
 */

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js'
import { useLiveFeed } from '../hooks/useLiveFeed'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

function AIAnalysis() {
  const { entriesA, exitsB, analysis, runAnalysis } = useLiveFeed()
  const [lastRun, setLastRun] = useState(null)

  useEffect(() => {
    if (entriesA.length > 0 && (!analysis || entriesA.length % 5 === 0)) {
      runAnalysis()
      setLastRun(new Date())
    }
  }, [entriesA.length, exitsB.length])

  const hasData = entriesA.length > 0

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--accent-primary)', marginBottom: '0.25rem' }}>🧠 AI Analysis Engine</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            {hasData ? `Analyzing ${entriesA.length} entries and ${exitsB.length} exits` : 'Waiting for live feed data...'}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          {lastRun && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Last run: {lastRun.toLocaleTimeString()}</p>}
          <button className="btn btn-primary" onClick={runAnalysis} style={{ fontSize: '0.8rem', padding: '0.4rem 1rem', marginTop: '0.25rem' }}>🔍 Run Now</button>
        </div>
      </div>

      {!hasData && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📊</div>
          <h3>No Data Yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Switch to Live Monitor to start the simulation.</p>
        </div>
      )}

      {analysis && hasData && (
        <>
          <div className="grid-dashboard">
            {[
              { label: 'Total Entries', value: analysis.stats.totalEntries, color: 'var(--accent-primary)' },
              { label: 'Total Exits', value: analysis.stats.totalExits, color: 'var(--success)' },
              { label: 'Anomaly Rate', value: analysis.stats.anomalyRate + '%', color: 'var(--danger)' },
              { label: 'Avg Transit', value: analysis.stats.averageTransitMinutes + 'm', color: 'var(--warning)' }
            ].map((stat, i) => (
              <div key={i} className="glass-card" style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.75rem', fontWeight: 700, color: stat.color }}>{stat.value}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Probable Suspects</h3>
            {analysis.suspects.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)' }}>No suspects detected in current window.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {analysis.suspects.map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                    style={{
                      padding: '1rem',
                      background: s.status === 'missing' ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
                      borderRadius: '8px',
                      borderLeft: `4px solid ${s.status === 'missing' ? 'var(--danger)' : 'var(--warning)'}`
                    }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <strong>#{i + 1} {s.entry?.description}</strong>
                      <span style={{ padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', background: s.status === 'missing' ? 'var(--danger)' : 'var(--warning)', color: '#fff' }}>
                        {s.status === 'missing' ? 'MISSING' : 'DELAY'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{s.reason}</p>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Confidence: {s.confidence}%</div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          <div className="grid-dashboard">
            <div className="glass-card">
              <h4 style={{ marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Confidence</h4>
              <Bar data={{
                labels: analysis.suspects.map((_, i) => `S${i + 1}`),
                datasets: [{ label: 'Confidence %', data: analysis.suspects.map(s => s.confidence), backgroundColor: analysis.suspects.map(s => s.status === 'missing' ? 'rgba(239,68,68,0.7)' : 'rgba(245,158,11,0.7)'), borderRadius: 6 }]
              }} options={{ responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, max: 100 } } }} />
            </div>
            <div className="glass-card">
              <h4 style={{ marginBottom: '0.75rem', color: 'var(--text-secondary)' }}>Distribution</h4>
              <Doughnut data={{
                labels: ['Normal', 'Delay', 'Missing'],
                datasets: [{ data: [analysis.stats.totalEntries - analysis.stats.missingCount - analysis.stats.delayedCount, analysis.stats.delayedCount, analysis.stats.missingCount], backgroundColor: ['rgba(34,197,94,0.7)', 'rgba(245,158,11,0.7)', 'rgba(239,68,68,0.7)'] }]
              }} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
            </div>
          </div>

          <div className="glass-card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {analysis.timeline.map((e, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem',
                  background: 'var(--bg-glass)', borderRadius: '6px',
                  borderLeft: `3px solid ${e.event === 'entry' ? 'var(--success)' : e.event === 'exit' ? 'var(--accent-primary)' : 'var(--warning)'}`
                }}>
                  <span style={{
                    width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: e.event === 'entry' ? 'rgba(34,197,94,0.2)' : 'rgba(56,189,248,0.2)',
                    color: e.event === 'entry' ? 'var(--success)' : 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 700
                  }}>
                    {e.event === 'entry' ? '→' : '←'}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{e.time}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{e.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </motion.div>
  )
}

export default AIAnalysis

