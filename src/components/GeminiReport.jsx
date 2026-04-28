/**
 * GeminiReport Component
 * Placeholder for AI-generated incident reports.
 */

import React from 'react'
import { motion } from 'framer-motion'

function GeminiReport({ currentIncident }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📄</div>
        <h3 style={{ marginBottom: '0.5rem' }}>Gemini AI Report</h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          {currentIncident
            ? `Generate detailed AI report for: ${currentIncident.title}`
            : 'Select an incident from the Camera Upload tab to generate a Gemini AI report.'}
        </p>
      </div>
    </motion.div>
  )
}

export default GeminiReport

