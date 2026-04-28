/**
 * useLiveFeed Hook
 * ----------------
 * Manages real-time CCTV simulation state.
 * Buffers entry/exit events, auto-runs analysis, manages alerts & history.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import {
  subscribe,
  startSimulation,
  stopSimulation,
  pauseSimulation,
  resumeSimulation,
  resetSimulation,
  getSimulationStatus,
  LOCATIONS
} from '../utils/cctvSimulator'
import { analyzeBlindSpot } from '../utils/analysisEngine'

const HISTORY_KEY = 'live_monitor_history'
const MAX_HISTORY = 50
const ANALYSIS_WINDOW_MS = 15000 // analyze every 15s of data

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []
  } catch {
    return []
  }
}

function saveHistory(items) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, MAX_HISTORY)))
}

export function useLiveFeed() {
  const [status, setStatus] = useState('stopped')
  const [entriesA, setEntriesA] = useState([])
  const [exitsB, setExitsB] = useState([])
  const [feedLog, setFeedLog] = useState([])
  const [alerts, setAlerts] = useState([])
  const [analysis, setAnalysis] = useState(null)
  const [stats, setStats] = useState({
    totalScanned: 0,
    anomaliesDetected: 0,
    activeAlerts: 0,
    lastAnomaly: null
  })
  const [history, setHistory] = useState(loadHistory)
  const [location] = useState(() => LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)])

  const bufferRef = useRef({ entriesA: [], exitsB: [] })
  const lastAnalysisRef = useRef(Date.now())
  const alertsRef = useRef([])

  const addAlert = useCallback((alert) => {
    const newAlert = { ...alert, id: Date.now() + Math.random(), createdAt: Date.now() }
    alertsRef.current = [newAlert, ...alertsRef.current].slice(0, 20)
    setAlerts([...alertsRef.current])
    setStats(prev => ({
      ...prev,
      anomaliesDetected: prev.anomaliesDetected + 1,
      activeAlerts: alertsRef.current.filter(a => !a.acknowledged).length,
      lastAnomaly: newAlert
    }))
  }, [])

  const acknowledgeAlert = useCallback((alertId) => {
    alertsRef.current = alertsRef.current.map(a =>
      a.id === alertId ? { ...a, acknowledged: true } : a
    )
    setAlerts([...alertsRef.current])
    setStats(prev => ({
      ...prev,
      activeAlerts: alertsRef.current.filter(a => !a.acknowledged).length
    }))
  }, [])

  const clearAlerts = useCallback(() => {
    alertsRef.current = []
    setAlerts([])
    setStats(prev => ({ ...prev, activeAlerts: 0 }))
  }, [])

  const pushToHistory = useCallback((incident) => {
    setHistory(prev => {
      const next = [incident, ...prev].slice(0, MAX_HISTORY)
      saveHistory(next)
      return next
    })
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    saveHistory([])
  }, [])

  // Auto-run analysis when buffer has enough data
  const runAnalysis = useCallback(() => {
    const buf = bufferRef.current
    if (buf.entriesA.length === 0) return

    const result = analyzeBlindSpot(buf.entriesA, buf.exitsB)
    setAnalysis(result)

    // Generate alerts from new suspects
    result.suspects.forEach(suspect => {
      const alreadyAlerted = alertsRef.current.some(
        a => a.entryId === suspect.entry?.id && a.status === suspect.status
      )
      if (!alreadyAlerted) {
        addAlert({
          severity: suspect.status === 'missing' ? 'critical' : 'warning',
          title: suspect.status === 'missing' ? 'Vehicle Missing' : 'Unusual Delay Detected',
          message: suspect.reason,
          entryId: suspect.entry?.id,
          status: suspect.status,
          confidence: suspect.confidence,
          time: suspect.entry?.time || nowTimeStr()
        })
      }
    })

    // Save to history if we have anomalies
    if (result.suspects.length > 0) {
      pushToHistory({
        id: `inc_${Date.now()}`,
        title: `Live Scan — ${location}`,
        location,
        status: 'active',
        createdAt: Date.now(),
        stats: result.stats,
        suspectCount: result.suspects.length,
        topConfidence: result.suspects[0]?.confidence || 0
      })
    }
  }, [addAlert, pushToHistory, location])

  useEffect(() => {
    const unsub = subscribe((event) => {
      if (event.type === 'status') {
        setStatus(event.status)
        return
      }

      if (event.type === 'entry') {
        const e = event.data
        bufferRef.current.entriesA.push(e)
        setEntriesA(prev => [...prev, e])
        setFeedLog(prev => [...prev.slice(-49), { type: 'entry', ...e }])
        setStats(prev => ({ ...prev, totalScanned: prev.totalScanned + 1 }))

        if (e.anomalyType === 'missing') {
          addAlert({
            severity: 'warning',
            title: 'No Exit Scheduled',
            message: `${e.description} entered but no exit is expected — possible missing vehicle.`,
            entryId: e.id,
            status: 'missing',
            confidence: 75,
            time: e.time
          })
        }
      }

      if (event.type === 'exit') {
        const e = event.data
        bufferRef.current.exitsB.push(e)
        setExitsB(prev => [...prev, e])
        setFeedLog(prev => [...prev.slice(-49), { type: 'exit', ...e }])

        if (e.anomalyType === 'delay') {
          addAlert({
            severity: 'warning',
            title: 'Delayed Exit',
            message: `${e.description} exited after ${e.transitMinutes} minutes (expected ~3 min).`,
            entryId: e.linkedEntryId,
            status: 'delay',
            confidence: 80,
            time: e.time
          })
        }
      }

      // Periodic auto-analysis
      const now = Date.now()
      if (now - lastAnalysisRef.current > ANALYSIS_WINDOW_MS) {
        lastAnalysisRef.current = now
        runAnalysis()
      }
    })

    return () => unsub()
  }, [addAlert, runAnalysis])

  const controls = {
    start: () => startSimulation({ intervalMs: 2500 }),
    stop: () => stopSimulation(),
    pause: () => pauseSimulation(),
    resume: () => resumeSimulation({ intervalMs: 2500 }),
    reset: () => {
      resetSimulation()
      setEntriesA([])
      setExitsB([])
      setFeedLog([])
      setAnalysis(null)
      setStats({ totalScanned: 0, anomaliesDetected: 0, activeAlerts: 0, lastAnomaly: null })
      bufferRef.current = { entriesA: [], exitsB: [] }
      lastAnalysisRef.current = Date.now()
      clearAlerts()
    }
  }

  return {
    status,
    entriesA,
    exitsB,
    feedLog,
    alerts,
    analysis,
    stats,
    history,
    location,
    controls,
    acknowledgeAlert,
    clearAlerts,
    clearHistory,
    runAnalysis
  }
}

function nowTimeStr() {
  return new Date().toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
