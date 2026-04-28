/**
 * useAuth Hook
 * ------------
 * Custom React hook that observes Firebase Authentication state.
 * Falls back to demo localStorage auth when Firebase is not configured.
 */

import { useState, useEffect } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { demoAuth } from '../utils/demoAuth'

// Check if Firebase is properly configured
const isFirebaseReady = auth && auth.app && auth.app.options.apiKey && !auth.app.options.apiKey.startsWith('demo-')

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isFirebaseReady) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        setUser(firebaseUser)
        setLoading(false)
      })
      return () => unsubscribe()
    } else {
      // Use demo auth fallback
      const unsubscribe = demoAuth.onAuthStateChanged(null, (demoUser) => {
        setUser(demoUser)
        setLoading(false)
      })
      return () => unsubscribe()
    }
  }, [])

  const logout = async () => {
    try {
      if (isFirebaseReady) {
        await signOut(auth)
      } else {
        await demoAuth.signOut()
      }
    } catch (error) {
      console.error('Logout error:', error)
      throw error
    }
  }

  return { user, loading, logout }
}
