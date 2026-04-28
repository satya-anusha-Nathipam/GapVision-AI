/**
 * App.jsx
 * -------
 * Root component with route configuration.
 * Handles authentication state and renders either public routes (landing, auth)
 * or protected dashboard routes based on user login status.
 */

import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'

import { useAuth } from './hooks/useAuth'

import Navbar from './components/Navbar'
import LandingPage from './components/LandingPage'
import Login from './components/Login'
import Signup from './components/Signup'
import Dashboard from './components/Dashboard'
import Footer from './components/Footer'

function App() {
  const { user, loading, logout } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div className="skeleton" style={{ width: '60px', height: '60px', borderRadius: '50%' }} />
        <div className="skeleton" style={{ width: '200px', height: '20px', borderRadius: '8px' }} />
      </div>
    )
  }

  return (
    <div className="app-wrapper">
      <Navbar user={user} logout={logout} />
      <AnimatePresence mode="wait">
        <Routes>
          <Route 
            path="/" 
            element={
              user ? <Navigate to="/dashboard" replace /> : <LandingPage />
            } 
          />
          <Route 
            path="/login" 
            element={
              user ? <Navigate to="/dashboard" replace /> : <Login />
            } 
          />
          <Route 
            path="/signup" 
            element={
              user ? <Navigate to="/dashboard" replace /> : <Signup />
            } 
          />
          <Route 
            path="/dashboard/*" 
            element={
              user ? <Dashboard /> : <Navigate to="/login" replace />
            } 
          />
        </Routes>
      </AnimatePresence>
      <Footer />
    </div>
  )
}

export default App
