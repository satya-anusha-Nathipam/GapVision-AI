/**
 * Mock Gemini API Integration
 * ---------------------------
 * Provides realistic AI-generated incident reports when a real Gemini API key
 * is not available. If VITE_GEMINI_API_KEY is set, attempts to call the real API.
 * Otherwise, falls back to deterministic template-based generation that mimics
 * Gemini's professional report style.
 */

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

/**
 * Generate a professional incident report based on analysis results
 * @param {Object} analysisResult - Output from analysisEngine.analyzeBlindSpot()
 * @param {Object} incidentMeta - Additional metadata { location, date, cameraAId, cameraBId }
 */
export async function generateSmartReport(analysisResult, incidentMeta = {}) {
  const { suspects, anomalies, stats } = analysisResult
  const { location = 'Unknown Road Segment', date = new Date().toLocaleDateString(), cameraAId = 'CAM-A-01', cameraBId = 'CAM-B-01' } = incidentMeta

  // If real API key exists, attempt to use Gemini API
  if (GEMINI_API_KEY) {
    try {
      return await callGeminiAPI(analysisResult, incidentMeta)
    } catch (err) {
      console.warn('Gemini API call failed, falling back to mock:', err)
    }
  }

  // Fallback: deterministic mock generation
  return generateMockReport(suspects, anomalies, stats, { location, date, cameraAId, cameraBId })
}

/**
 * Attempt to call the real Gemini API
 */
async function callGeminiAPI(analysisResult, incidentMeta) {
  const prompt = buildPrompt(analysisResult, incidentMeta)
  
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 800
        }
      })
    }
  )

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status}`)
  }

  const data = await response.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text || generateMockReport(
    analysisResult.suspects, analysisResult.anomalies, analysisResult.stats, incidentMeta
  )
}

/**
 * Build a detailed prompt for Gemini
 */
function buildPrompt(analysisResult, incidentMeta) {
  const { suspects, anomalies, stats } = analysisResult
  const { location, date, cameraAId, cameraBId } = incidentMeta

  let suspectDescriptions = suspects.map((s, i) => {
    if (s.status === 'missing') {
      return `${i + 1}. ${s.entry.description} entered at ${s.entry.time} but was never seen exiting. Confidence: ${s.confidence}%`
    }
    return `${i + 1}. ${s.entry.description} entered at ${s.entry.time}, exited at ${s.exit.time} after ${s.transitTime} minutes (unusual delay of ${s.delayMinutes} min). Confidence: ${s.confidence}%`
  }).join('\n')

  return `You are an AI forensic analyst for a Smart Blind Spot Road Incident Detection System.

INCIDENT SUMMARY:
- Location: ${location}
- Date: ${date}
- Camera A (Entry): ${cameraAId}
- Camera B (Exit): ${cameraBId}
- Total vehicles/persons entered: ${stats.totalEntries}
- Total vehicles/persons exited: ${stats.totalExits}
- Missing/unaccounted: ${stats.missingCount}
- Suspicious delays: ${stats.delayedCount}
- Anomaly rate: ${stats.anomalyRate}%

SUSPECT ANALYSIS:
${suspectDescriptions || 'No suspects identified.'}

ANOMALIES DETECTED:
${anomalies.map(a => `- ${a.type.toUpperCase()}: ${a.description} (Severity: ${a.severity}, Confidence: ${a.confidence}%)`).join('\n') || 'No anomalies detected.'}

Please generate a professional forensic report (3-5 paragraphs) that:
1. Summarizes the incident scenario
2. Identifies the most probable suspect vehicles/persons
3. Explains the reasoning based on timing and behavior anomalies
4. Provides recommendations for authorities
5. Maintains objective, evidence-based tone`
}

/**
 * Generate a realistic mock report without external API
 */
function generateMockReport(suspects, anomalies, stats, meta) {
  const { location, date, cameraAId, cameraBId } = meta
  
  let report = `FORENSIC INCIDENT REPORT\n`
  report += `═══════════════════════════════════════\n\n`
  report += `Incident Location: ${location}\n`
  report += `Analysis Date: ${date}\n`
  report += `Monitoring System: Smart Blind Spot Detection v1.0\n`
  report += `Data Sources: ${cameraAId} (Entry), ${cameraBId} (Exit)\n\n`

  report += `EXECUTIVE SUMMARY\n`
  report += `─────────────────\n`
  report += `The AI analysis engine processed ${stats.totalEntries} entry records and ${stats.totalExits} exit records from the blind spot monitoring zone. An anomaly rate of ${stats.anomalyRate}% was detected, with ${stats.missingCount} missing exit records and ${stats.delayedCount} suspicious delay events. The system has flagged ${suspects.length} entity/entities for further investigation.\n\n`

  if (suspects.length > 0) {
    report += `PROBABLE SUSPECT ANALYSIS\n`
    report += `─────────────────────────\n`
    
    suspects.forEach((suspect, idx) => {
      if (suspect.status === 'missing') {
        report += `${idx + 1}. PRIMARY SUSPECT - MISSING ENTITY\n`
        report += `   Description: ${suspect.entry.description}\n`
        report += `   Entry Time: ${suspect.entry.time} via ${cameraAId}\n`
        report += `   Status: Entered blind spot zone but NO CORRESPONDING EXIT detected at ${cameraBId}.\n`
        report += `   Confidence Score: ${suspect.confidence}%\n`
        report += `   Assessment: This entity is unaccounted for and may have been involved in an incident within the blind spot zone, or may have exited through an unmonitored route. Immediate area search is recommended.\n\n`
      } else {
        report += `${idx + 1}. SUSPICIOUS DELAY - ${suspect.entry.description.toUpperCase()}\n`
        report += `   Entry Time: ${suspect.entry.time} via ${cameraAId}\n`
        report += `   Exit Time: ${suspect.exit.time} via ${cameraBId}\n`
        report += `   Transit Duration: ${suspect.transitTime} minutes (Expected: ~3 minutes)\n`
        report += `   Delay: ${suspect.delayMinutes} minutes above normal threshold\n`
        report += `   Confidence Score: ${suspect.confidence}%\n`
        report += `   Assessment: The unusual delay suggests the entity stopped or slowed significantly within the blind spot zone. This behavioral anomaly correlates with potential incident involvement.\n\n`
      }
    })
  }

  if (anomalies.length > 0) {
    report += `ANOMALY BREAKDOWN\n`
    report += `─────────────────\n`
    anomalies.forEach(a => {
      report += `• [${a.severity.toUpperCase()}] ${a.type}: ${a.description} (Confidence: ${a.confidence}%)\n`
    })
    report += `\n`
  }

  report += `RECOMMENDATIONS\n`
  report += `───────────────\n`
  report += `1. Cross-reference flagged suspect descriptions with local traffic violation databases.\n`
  report += `2. Dispatch patrol units to inspect the blind spot zone for physical evidence.\n`
  report += `3. Review adjacent road cameras if available to trace suspect movement beyond monitored area.\n`
  report += `4. If applicable, alert hospitals and emergency services for potential hit-and-run casualties.\n`
  report += `5. Preserve all footage metadata as legal evidence per chain-of-custody protocols.\n\n`

  report += `Report generated by Smart Blind Spot AI Engine.\n`
  report += `This analysis is probabilistic and should be corroborated with human investigation.\n`

  return report
}

export default generateSmartReport

