/**
 * EmergencyAlert Component
 * Placeholder for emergency alert system.
 */

import React from 'react'
import { motion } from 'framer-motion'

function EmergencyAlert() {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚨</div>
        <h3 style={{ marginBottom: '0.5rem' }}>Emergency Alert System</h3>
        <p style={{ color: 'var(--text-secondary)' }}>
          Emergency alert and notification system coming soon.
        </p>
      </div>
    </motion.div>
  )
}

export default EmergencyAlert

