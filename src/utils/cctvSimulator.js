/**
 * CCTV Simulator Engine
 * ---------------------
 * Simulates real-time vehicle/person detection from two cameras.
 * Camera A = entry point, Camera B = exit point.
 * Intentionally injects anomalies (missing vehicles, delays) for demo.
 */

const VEHICLES = [
  'Red sedan', 'Black SUV', 'White van', 'Blue hatchback',
  'Silver truck', 'Green motorcycle', 'Grey minivan', 'Yellow taxi',
  'Orange Jeep', 'Purple convertible', 'Brown pickup', 'White delivery truck',
  'Black motorcycle', 'Red sports car', 'Grey sedan', 'White SUV'
]

const PERSONS = [
  'Person in dark jacket', 'Person with backpack', 'Two persons walking',
  'Person on bicycle', 'Runner in reflective vest', 'Person with umbrella',
  'Group of 3 persons', 'Person pushing cart', 'Person in hoodie',
  'Child with adult', 'Person carrying bag'
]

const LOCATIONS = [
  'Highway 101, Mile Marker 45', 'Main St Bridge, Downtown',
  'Industrial Rd, Sector 7', 'Coastal Hwy, Junction 12',
  'Route 66, Exit 23', 'City Center Tunnel',
  'East-West Corridor, Gate A', 'Harbor Front Road'
]

// Simulation state
let isRunning = false
let timerId = null
let entryIdCounter = 1
let exitIdCounter = 1
let pendingExits = [] // entries that should generate exits later
const listeners = new Set()

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function nowTimeStr() {
  const now = new Date()
  return now.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

function formatTime(minutes) {
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  const period = hrs >= 12 ? 'PM' : 'AM'
  const displayHrs = hrs > 12 ? hrs - 12 : (hrs === 0 ? 12 : hrs)
  return `${displayHrs}:${mins.toString().padStart(2, '0')} ${period}`
}

function createEntryEvent() {
  const isVehicle = Math.random() > 0.25
  const description = isVehicle ? randomItem(VEHICLES) : randomItem(PERSONS)
  const type = isVehicle ? 'vehicle' : 'person'

  // Decide anomaly type for this entry
  const roll = Math.random()
  let anomalyType = 'normal' // normal exit expected
  if (roll < 0.15) anomalyType = 'missing'      // 15% missing
  else if (roll < 0.30) anomalyType = 'delay'   // 15% delayed

  const transitMinutes = anomalyType === 'delay'
    ? randomInt(8, 20)
    : randomInt(1, 4)

  const entry = {
    id: `A${entryIdCounter++}`,
    camera: 'A',
    time: nowTimeStr(),
    description,
    type,
    timestamp: Date.now(),
    anomalyType,
    expectedTransitMinutes: transitMinutes
  }

  if (anomalyType !== 'missing') {
    // Schedule an exit for this entry
    pendingExits.push({
      entryId: entry.id,
      description: entry.description,
      type: entry.type,
      exitTime: Date.now() + transitMinutes * 60 * 1000,
      anomalyType,
      transitMinutes
    })
  }

  return entry
}

function createExitEvent(pending) {
  return {
    id: `B${exitIdCounter++}`,
    camera: 'B',
    time: nowTimeStr(),
    description: pending.description,
    type: pending.type,
    timestamp: Date.now(),
    anomalyType: pending.anomalyType,
    transitMinutes: pending.transitMinutes,
    linkedEntryId: pending.entryId
  }
}

function notify(event) {
  listeners.forEach(cb => {
    try { cb(event) } catch (e) { console.error(e) }
  })
}

function tick() {
  if (!isRunning) return

  const now = Date.now()

  // 1. Emit new entry from Camera A (70% chance each tick)
  if (Math.random() < 0.70) {
    notify({ type: 'entry', data: createEntryEvent() })
  }

  // 2. Check for due exits from Camera B
  const ready = pendingExits.filter(p => p.exitTime <= now)
  pendingExits = pendingExits.filter(p => p.exitTime > now)

  ready.forEach(p => {
    notify({ type: 'exit', data: createExitEvent(p) })
  })

  // 3. Heartbeat tick
  notify({ type: 'tick', timestamp: now })
}

// ─── Public API ─────────────────────────────────────────────

export function startSimulation(opts = {}) {
  if (isRunning) return
  isRunning = true
  entryIdCounter = 1
  exitIdCounter = 1
  pendingExits = []

  const interval = opts.intervalMs || 2500 // default 2.5s between ticks
  timerId = setInterval(tick, interval)

  // Initial burst
  tick()
  notify({ type: 'status', status: 'running' })
}

export function stopSimulation() {
  isRunning = false
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
  pendingExits = []
  notify({ type: 'status', status: 'stopped' })
}

export function pauseSimulation() {
  if (!isRunning) return
  isRunning = false
  if (timerId) {
    clearInterval(timerId)
    timerId = null
  }
  notify({ type: 'status', status: 'paused' })
}

export function resumeSimulation(opts = {}) {
  if (isRunning) return
  isRunning = true
  const interval = opts.intervalMs || 2500
  timerId = setInterval(tick, interval)
  notify({ type: 'status', status: 'running' })
}

export function resetSimulation() {
  stopSimulation()
  entryIdCounter = 1
  exitIdCounter = 1
  pendingExits = []
  notify({ type: 'status', status: 'reset' })
}

export function subscribe(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export function getSimulationStatus() {
  return {
    isRunning,
    pendingExitsCount: pendingExits.length,
    nextEventIn: pendingExits.length > 0
      ? Math.max(0, Math.min(...pendingExits.map(p => p.exitTime)) - Date.now())
      : null
  }
}

export { LOCATIONS, nowTimeStr, formatTime }

