/**
 * SdgSection Component
 * --------------------
 * Displays UN Sustainable Development Goals alignment cards.
 * Highlights SDG 3, SDG 9, and SDG 11 with icons and descriptions.
 */

import React from 'react'
import { motion } from 'framer-motion'

const sdgs = [
  {
    number: '03',
    title: 'Good Health & Well-being',
    description: 'By rapidly detecting hit-and-runs and road incidents, we enable faster emergency response, reducing fatalities and serious injuries in blind spot zones.',
    color: '#22c55e',
    icon: '🏥'
  },
  {
    number: '09',
    title: 'Industry, Innovation & Infrastructure',
    description: 'Leveraging Google AI (Gemini), Firebase, and TensorFlow.js to build resilient infrastructure and foster technological innovation in public safety.',
    color: '#f97316',
    icon: '🚀'
  },
  {
    number: '11',
    title: 'Sustainable Cities & Communities',
    description: 'Making urban and rural roads safer through intelligent monitoring, contributing to sustainable transport systems and safer public spaces.',
    color: '#3b82f6',
    icon: '🏙️'
  }
]

function SdgSection() {
  return (
    <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: '3rem' }}
        >
          <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
            Aligning with Global Goals
          </h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
            Our solution directly contributes to the UN Sustainable Development Goals 
            through technology-driven public safety innovation.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '1.5rem'
        }}>
          {sdgs.map((sdg, idx) => (
            <motion.div
              key={sdg.number}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.15 }}
              style={{
                background: 'var(--bg-card)',
                border: `1px solid ${sdg.color}30`,
                borderRadius: 'var(--radius-md)',
                padding: '2rem',
                position: 'relative',
                overflow: 'hidden',
                transition: 'transform var(--transition-base), box-shadow var(--transition-base)'
              }}
              whileHover={{ 
                transform: 'translateY(-4px)',
                boxShadow: `0 10px 30px ${sdg.color}20`
              }}
            >
              <div style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                fontSize: '8rem',
                opacity: 0.05,
                fontWeight: 800,
                color: sdg.color,
                fontFamily: 'var(--font-display)'
              }}>
                {sdg.number}
              </div>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{sdg.icon}</div>
              <h3 style={{ 
                fontSize: '1.1rem', 
                marginBottom: '0.75rem',
                color: sdg.color,
                fontWeight: 700
              }}>
                SDG {sdg.number}: {sdg.title}
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                {sdg.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default SdgSection

