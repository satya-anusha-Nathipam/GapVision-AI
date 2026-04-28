/**
 * TensorFlow.js Object Detection Helper
 * -------------------------------------
 * Lightweight wrapper for COCO-SSD model to detect vehicles and persons
 * in uploaded camera footage/images. Runs entirely client-side.
 * 
 * Usage:
 *   const detector = await createDetector();
 *   const predictions = await detectObjects(detector, imageElement);
 */

import * as cocoSsd from '@tensorflow-models/coco-ssd'
import '@tensorflow/tfjs'

let model = null

/**
 * Load the COCO-SSD model (cached after first load)
 */
export async function createDetector() {
  if (model) return model
  
  try {
    console.log('[TF.js] Loading COCO-SSD model...')
    model = await cocoSsd.load({ base: 'lite_mobilenet_v2' })
    console.log('[TF.js] Model loaded successfully')
    return model
  } catch (error) {
    console.error('[TF.js] Failed to load model:', error)
    throw new Error('Object detection model failed to load. Check console for details.')
  }
}

/**
 * Detect objects in an image element
 * @param {Object} detector - Loaded COCO-SSD model
 * @param {HTMLImageElement} imageElement - Image to analyze
 * @returns {Array} Filtered predictions relevant to road incidents
 */
export async function detectObjects(detector, imageElement) {
  if (!detector || !imageElement) {
    return []
  }

  try {
    const predictions = await detector.detect(imageElement)
    
    // Filter for relevant classes: person, car, motorcycle, bicycle, bus, truck
    const relevantClasses = ['person', 'car', 'motorcycle', 'bicycle', 'bus', 'truck']
    
    const filtered = predictions
      .filter(p => relevantClasses.includes(p.class))
      .map(p => ({
        class: p.class,
        confidence: Math.round(p.score * 100),
        boundingBox: p.bbox  // [x, y, width, height]
      }))
      .sort((a, b) => b.confidence - a.confidence)

    return filtered
  } catch (error) {
    console.error('[TF.js] Detection error:', error)
    return []
  }
}

/**
 * Generate a human-readable description from detection results
 * e.g., "Black car, Person walking"
 */
export function generateDescription(detections, userNotes = '') {
  if (!detections || detections.length === 0) {
    return userNotes || 'Unidentified object'
  }

  const counts = {}
  detections.forEach(d => {
    counts[d.class] = (counts[d.class] || 0) + 1
  })

  const parts = []
  Object.entries(counts).forEach(([cls, count]) => {
    const article = count > 1 ? `${count}` : 'a'
    const plural = count > 1 ? 's' : ''
    parts.push(`${article} ${cls}${plural}`)
  })

  let description = parts.join(', ')
  if (userNotes) {
    description += ` (${userNotes})`
  }

  return description
}

/**
 * Check if TensorFlow.js is supported in current browser
 */
export function isTfjsSupported() {
  return typeof window !== 'undefined' && 
         window.navigator && 
         !!window.navigator.userAgent
}

