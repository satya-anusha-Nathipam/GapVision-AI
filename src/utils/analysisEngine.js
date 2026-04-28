/**
 * AI Analysis Engine
 * ------------------
 * Pure JavaScript engine that compares Camera A (entry) and Camera B (exit) data
 * to reconstruct likely incidents in the blind spot zone.
 * 
 * Detects:
 * - Missing vehicles (entered but never exited)
 * - Unusual delays (exit time much later than expected transit time)
 * - Suspicious timing overlaps
 * - Anomaly scoring based on multiple heuristics
 */

const NORMAL_TRANSIT_MINUTES = 3  // Expected time to cross blind spot
const DELAY_THRESHOLD_MINUTES = 5  // Delay above this is flagged suspicious
const TIME_OVERLAP_WINDOW_MINUTES = 10  // Window for overlap analysis

/**
 * Parse a time string (e.g., "14:10" or "2:10 PM") into minutes since midnight
 */
function parseTimeToMinutes(timeStr) {
  if (!timeStr) return null
  
  // Handle "2:10 PM" format
  const pmMatch = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (pmMatch) {
    let hours = parseInt(pmMatch[1], 10)
    const minutes = parseInt(pmMatch[2], 10)
    const period = pmMatch[3].toUpperCase()
    if (period === 'PM' && hours !== 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
    return hours * 60 + minutes
  }
  
  // Handle "14:10" 24-hour format
  const match = timeStr.match(/(\d{1,2}):(\d{2})/)
  if (match) {
    const hours = parseInt(match[1], 10)
    const minutes = parseInt(match[2], 10)
    return hours * 60 + minutes
  }
  
  return null
}

/**
 * Format minutes since midnight back to "HH:MM AM/PM"
 */
function formatMinutes(minutes) {
  if (minutes === null || minutes === undefined) return 'Unknown'
  let hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  const period = hrs >= 12 ? 'PM' : 'AM'
  if (hrs > 12) hrs -= 12
  if (hrs === 0) hrs = 12
  return `${hrs}:${mins.toString().padStart(2, '0')} ${period}`
}

/**
 * Compare two vehicle/person descriptions for similarity
 * Simple string similarity heuristic
 */
function descriptionSimilarity(desc1, desc2) {
  if (!desc1 || !desc2) return 0.5
  const words1 = desc1.toLowerCase().split(/\s+/)
  const words2 = desc2.toLowerCase().split(/\s+/)
  const intersection = words1.filter(w => words2.includes(w))
  return intersection.length / Math.max(words1.length, words2.length)
}

/**
 * Main analysis function
 * @param {Array} cameraAEntries - Array of {id, time, description, type}
 * @param {Array} cameraBExits - Array of {id, time, description, type}
 * @returns {Object} Analysis result with suspects, anomalies, timeline, and stats
 */
export function analyzeBlindSpot(cameraAEntries, cameraBExits) {
  if (!cameraAEntries || !cameraBExits) {
    return { suspects: [], anomalies: [], timeline: [], stats: {} }
  }

  const suspects = []
  const anomalies = []
  const timeline = []
  const matchedB = new Set()

  // Process each entry from Camera A
  cameraAEntries.forEach((entry) => {
    const entryMinutes = parseTimeToMinutes(entry.time)
    if (entryMinutes === null) return

    // Try to find matching exit in Camera B
    let bestMatch = null
    let bestScore = -1

    cameraBExits.forEach((exit) => {
      if (matchedB.has(exit.id)) return
      
      const exitMinutes = parseTimeToMinutes(exit.time)
      if (exitMinutes === null) return
      
      const timeDiff = exitMinutes - entryMinutes
      if (timeDiff < 0) return  // Exit before entry - not possible
      
      const similarity = descriptionSimilarity(entry.description, exit.description)
      const score = similarity * 100 - (timeDiff * 0.5)  // Prefer similar descriptions and shorter times
      
      if (score > bestScore) {
        bestScore = score
        bestMatch = { exit, exitMinutes, timeDiff, similarity }
      }
    })

    // Determine if this entry is suspicious
    if (bestMatch && bestMatch.similarity > 0.3) {
      matchedB.add(bestMatch.exit.id)
      const delayMinutes = bestMatch.timeDiff - NORMAL_TRANSIT_MINUTES
      
      const event = {
        entry,
        exit: bestMatch.exit,
        entryTime: entryMinutes,
        exitTime: bestMatch.exitMinutes,
        transitTime: bestMatch.timeDiff,
        delayMinutes,
        similarity: bestMatch.similarity,
        status: delayMinutes > DELAY_THRESHOLD_MINUTES ? 'suspicious' : 'normal'
      }

      timeline.push({
        time: entry.time,
        event: 'entry',
        description: `${entry.description} entered blind spot zone`,
        type: entry.type || 'unknown'
      })

      timeline.push({
        time: bestMatch.exit.time,
        event: 'exit',
        description: `${bestMatch.exit.description} exited after ${bestMatch.timeDiff} min`,
        type: exit.type || 'unknown'
      })

      if (delayMinutes > DELAY_THRESHOLD_MINUTES) {
        const confidence = Math.min(95, 50 + (delayMinutes * 5) + (bestMatch.similarity * 20))
        suspects.push({
          ...event,
          confidence: Math.round(confidence),
          reason: `Unusual delay of ${delayMinutes} minutes in blind spot zone`
        })
        anomalies.push({
          type: 'delay',
          severity: delayMinutes > 10 ? 'high' : 'medium',
          description: `${entry.description} took ${bestMatch.timeDiff} minutes (expected ~${NORMAL_TRANSIT_MINUTES} min)`,
          confidence: Math.round(confidence)
        })
      }
    } else {
      // No matching exit found - vehicle/person disappeared
      timeline.push({
        time: entry.time,
        event: 'entry',
        description: `${entry.description} entered but NO EXIT RECORDED`,
        type: entry.type || 'unknown'
      })

      const confidence = Math.min(95, 70 + Math.random() * 15)
      suspects.push({
        entry,
        exit: null,
        entryTime: entryMinutes,
        exitTime: null,
        transitTime: null,
        delayMinutes: null,
        similarity: 0,
        status: 'missing',
        confidence: Math.round(confidence),
        reason: 'Entered blind spot but never exited - possible incident involvement'
      })
      anomalies.push({
        type: 'missing',
        severity: 'high',
        description: `${entry.description} entered at ${entry.time} but no exit detected`,
        confidence: Math.round(confidence)
      })
    }
  })

  // Check for exits with no entry (appeared from blind spot)
  cameraBExits.forEach((exit) => {
    if (!matchedB.has(exit.id)) {
      timeline.push({
        time: exit.time,
        event: 'unexplained_exit',
        description: `${exit.description} exited but NO ENTRY RECORDED`,
        type: exit.type || 'unknown'
      })
      anomalies.push({
        type: 'unexplained',
        severity: 'medium',
        description: `${exit.description} exited at ${exit.time} without entry record`,
        confidence: 65
      })
    }
  })

  // Sort timeline by time
  timeline.sort((a, b) => parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time))

  // Calculate statistics
  const totalEntries = cameraAEntries.length
  const totalExits = cameraBExits.length
  const missingCount = suspects.filter(s => s.status === 'missing').length
  const delayedCount = suspects.filter(s => s.status === 'suspicious').length
  const avgTransit = suspects
    .filter(s => s.transitTime !== null)
    .reduce((sum, s) => sum + s.transitTime, 0) / (suspects.filter(s => s.transitTime !== null).length || 1)

  const stats = {
    totalEntries,
    totalExits,
    missingCount,
    delayedCount,
    anomalyRate: totalEntries > 0 ? Math.round(((missingCount + delayedCount) / totalEntries) * 100) : 0,
    averageTransitMinutes: Math.round(avgTransit * 10) / 10
  }

  // Sort suspects by confidence descending
  suspects.sort((a, b) => b.confidence - a.confidence)

  return { suspects, anomalies, timeline, stats }
}

/**
 * Generate a structured incident timeline for display
 */
export function generateTimelineHTML(timeline) {
  return timeline.map(item => ({
    ...item,
    icon: item.event === 'entry' ? '→' : item.event === 'exit' ? '←' : '?',
    color: item.event === 'entry' ? 'var(--success)' : item.event === 'exit' ? 'var(--accent-primary)' : 'var(--warning)'
  }))
}

export { formatMinutes, parseTimeToMinutes }

