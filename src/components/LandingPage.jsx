/**
 * LandingPage Component
 * ---------------------
 * Professional hero section explaining the problem, solution,
 * SDG impact, and CTA buttons. Designed with futuristic animations.
 */

import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SdgSection from './SdgSection'

function LandingPage() {
  const features = [
    {
      icon: '📹',
      title: 'Dual Camera AI',
      description: 'Analyzes entry and exit footage from both ends of blind spot roads to detect anomalies.'
    },
    {
      icon: '🧠',
      title: 'Smart Reconstruction',
      description: 'Reconstructs probable incident timelines using advanced heuristics and delay analysis.'
    },
    {
      icon: '🗺️',
      title: 'Google Maps Integration',
      description: 'Visualizes camera locations, blind spot zones, and incident pins on interactive maps.'
    },
    {
      icon: '📄',
      title: 'Gemini AI Reports',
      description: 'Generates professional forensic reports with suspect identification and recommendations.'
    },
    {
      icon: '🚨',
      title: 'Instant Alerts',
      description: 'One-click emergency alerts to authorities with automated incident summaries.'
    },
    {
      icon: '📊',
      title: 'Case History',
      description: 'Persistent Firestore database stores all incidents for future reference and pattern analysis.'
    }
  ]

  return (
    <div style={{ paddingTop: '80px' }}>
      {/* Hero Section */}
      <section style={{
        minHeight: '90vh',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        padding: '4rem 0'
      }}>
        {/* Background gradient orbs */}
        <div style={{
          position: 'absolute',
          top: '10%',
          left: '10%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--accent-glow), transparent 70%)',
          opacity: 0.3,
          filter: 'blur(60px)',
          zIndex: 0
        }} />
        <div style={{
          position: 'absolute',
          bottom: '10%',
          right: '10%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--danger-glow), transparent 70%)',
          opacity: 0.2,
          filter: 'blur(60px)',
          zIndex: 0
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4rem',
            alignItems: 'center'
          }}>
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div style={{
                display: 'inline-block',
                padding: '0.5rem 1rem',
                borderRadius: '50px',
                background: 'rgba(56, 189, 248, 0.1)',
                border: '1px solid var(--border-color)',
                color: 'var(--accent-primary)',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '1.5rem'
              }}>
                🏆 Google Solution Challenge 2024
              </div>
              <h1 style={{
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                lineHeight: 1.1,
                marginBottom: '1.5rem',
                background: 'linear-gradient(135deg, var(--text-primary), var(--accent-primary))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Smart Blind Spot<br />
                Road Incident Detection
              </h1>
              <p style={{
                fontSize: '1.15rem',
                color: 'var(--text-secondary)',
                marginBottom: '2rem',
                lineHeight: 1.7,
                maxWidth: '540px'
              }}>
                AI-powered system that reconstructs incidents in road blind spots 
                by analyzing dual-camera entry/exit data. Identifying suspects, 
                detecting anomalies, and saving lives.
              </p>
              <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <Link to="/signup" className="btn btn-primary" style={{ padding: '1rem 2rem' }}>
                  Start Investigation →
                </Link>
                <Link to="/login" className="btn btn-outline" style={{ padding: '1rem 2rem' }}>
                  Existing Account
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <div className="animate-float" style={{
                width: '100%',
                maxWidth: '500px',
                aspectRatio: '1',
                borderRadius: '24px',
                background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.1), rgba(129, 140, 248, 0.1))',
                border: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '8rem',
                position: 'relative',
                overflow: 'hidden'
              }}>
                🛡️
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(135deg, transparent 40%, rgba(56, 189, 248, 0.05) 100%)'
                }} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section style={{ padding: '6rem 0', background: 'var(--bg-secondary)' }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>The Problem</h2>
            <p style={{
              color: 'var(--text-secondary)',
              maxWidth: '700px',
              margin: '0 auto',
              fontSize: '1.1rem'
            }}>
              Road blind spots between cameras are hotspots for hit-and-runs, crimes, and accidents. 
              Without coverage, investigators lack evidence to reconstruct what happened.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--accent-primary)' }}>Our Solution</h2>
            <p style={{
              color: 'var(--text-secondary)',
              maxWidth: '700px',
              margin: '0 auto',
              fontSize: '1.1rem'
            }}>
              By correlating entry and exit data from dual cameras with AI analysis, 
              we reconstruct incidents, identify suspect vehicles, and generate 
              actionable forensic reports — all in real-time.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ padding: '6rem 0' }}>
        <div className="container">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', fontSize: '2.5rem', marginBottom: '3rem' }}
          >
            Platform Features
          </motion.h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}>
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="glass-card"
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{feature.icon}</div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SDG Section */}
      <SdgSection />

      {/* CTA Section */}
      <section style={{
        padding: '6rem 0',
        background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.05), rgba(129, 140, 248, 0.05))',
        textAlign: 'center'
      }}>
        <div className="container">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
              Ready to Make Roads Safer?
            </h2>
            <p style={{
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto 2rem',
              fontSize: '1.1rem'
            }}>
              Join the mission to eliminate road blind spots. Deploy our AI system 
              and give authorities the tools they need to solve incidents faster.
            </p>
            <Link to="/signup" className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
              Get Started Free →
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

export default LandingPage

