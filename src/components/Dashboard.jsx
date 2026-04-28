/**
 * Dashboard Component — Real-Time Monitoring Center
 * -------------------------------------------------
 * Main dashboard with live CCTV feeds as the default view.
 * All modules receive shared live-feed context for real-time updates.
 */

import React, { useState } from 'react'
import { motion } from 'framer-motion'

import { useLiveFeed } from '../hooks/useLiveFeed'
import LiveMonitor from './LiveMonitor'
import AIAnalysis from './AIAnalysis'
import BlindSpotMap from './BlindSpotMap'
import GeminiReport from './GeminiReport'
import EmergencyAlert from './EmergencyAlert'
import History from './History'

const tabs = [
  { id: 'live',    label: '📡 Live Monitor',    component: LiveMonitor },
  { id: 'analysis', label: '🧠 AI Analysis',    component: AIAnalysis },
  { id: 'alert',    label: '🚨 Alerts',         component: EmergencyAlert },
  { id: 'history',  label: '📊 History',        component: History },
  { id: 'map',      label: '🗺️ Zone Map',       component: BlindSpotMap },
  { id: 'report',   label: '📄 Report',         component: GeminiReport },
]

function Dashboard() {
  const [activeTab, setActiveTab] = useState('live')
  const liveFeed = useLiveFeed()

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || LiveMonitor

  const alertCount = liveFeed.alerts.filter(a => !a.acknowledged).length

  return (
    <div style={{ paddingTop: '80px', minHeight: '100vh' }}>
      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Dashboard Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2rem' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span>🛡️</span>
                Monitoring Center
              </h1>
              <p style={{ color: 'var(--text-secondary)' }}>
                Real-time blind spot surveillance &amp; anomaly detection
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.4rem 0.8rem',
                background: liveFeed.status === 'running' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                borderRadius: '20px',
                border: `1px solid ${liveFeed.status === 'running' ? 'var(--success)' : 'var(--danger)'}`,
                fontSize: '0.8rem',
                fontWeight: 600,
                color: liveFeed.status === 'running' ? 'var(--success)' : 'var(--danger)'
              }}>
                <span className="recording-dot" style={{ width: '8px', height: '8px' }} />
                {liveFeed.status === 'running' ? 'SYSTEM ONLINE' : 'SYSTEM OFFLINE'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '2rem',
          overflowX: 'auto',
          paddingBottom: '0.5rem',
          borderBottom: '1px solid var(--border-color)'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="btn"
              style={{
                padding: '0.625rem 1.25rem',
                fontSize: '0.9rem',
                whiteSpace: 'nowrap',
                position: 'relative',
                background: activeTab === tab.id
                  ? 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
                  : 'var(--bg-glass)',
                color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
                border: `1px solid ${activeTab === tab.id ? 'transparent' : 'var(--border-color)'}`,
                borderRadius: 'var(--radius-sm)',
                transition: 'all var(--transition-fast)',
              }}
            >
              {tab.label}
              {tab.id === 'alert' && alertCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  background: 'var(--danger)',
                  color: '#fff',
                  fontSize: '0.65rem',
                  fontWeight: 700,
                  padding: '0.1rem 0.4rem',
                  borderRadius: '10px',
                  minWidth: '18px',
                  textAlign: 'center'
                }}>
                  {alertCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <ActiveComponent />
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard

