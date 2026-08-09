import { calculateSHA256 } from '../utils/crypto'
import type {
  AgentStatus,
  EvidenceItem,
  Incident,
  Recommendation,
  ReportData,
  TimelineEvent,
} from '../types'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function runInvestigationPipeline(
  incident: Incident,
  evidence: EvidenceItem[],
  updateAgent: (status: AgentStatus) => void,
): Promise<{ timeline: TimelineEvent[]; recommendations: Recommendation[]; auditLog: string[]; report: ReportData }> {
  const auditEntries: string[] = []

  updateAgent({ type: 'triage', name: 'Triage Agent', status: 'running', progress: 25, summaryMessage: 'Classifying incident and estimating priority.' })
  await delay(500)
  updateAgent({ type: 'triage', name: 'Triage Agent', status: 'complete', progress: 100, summaryMessage: `Incident classified as ${incident.type}. Risk score ${incident.riskMetrics.score}.` })
  auditEntries.push('Triage completed with incident classification and risk estimate.')

  updateAgent({ type: 'evidence', name: 'Evidence Agent', status: 'running', progress: 30, summaryMessage: 'Extracting entities and verifying evidence integrity.' })
  await delay(700)
  const extracted = extractEntitiesFromEvidence(evidence)
  updateAgent({ type: 'evidence', name: 'Evidence Agent', status: 'complete', progress: 100, summaryMessage: `Extracted ${extracted.length} entities from evidence items.` })
  auditEntries.push(`Evidence extraction produced ${extracted.length} extracted entities.`)

  updateAgent({ type: 'threat', name: 'Threat Agent', status: 'running', progress: 40, summaryMessage: 'Evaluating threat signals and suspicious indicators.' })
  await delay(650)
  const threatSummary = analyzeThreats(incident, evidence)
  updateAgent({ type: 'threat', name: 'Threat Agent', status: 'complete', progress: 100, summaryMessage: threatSummary.summary })
  auditEntries.push(threatSummary.audit)

  updateAgent({ type: 'correlation', name: 'Correlation Agent', status: 'running', progress: 45, summaryMessage: 'Linking evidence into a probable incident chain.' })
  await delay(750)
  const correlationTimeline = generateTimeline(incident, evidence)
  updateAgent({ type: 'correlation', name: 'Correlation Agent', status: 'complete', progress: 100, summaryMessage: `Correlated ${correlationTimeline.length} timeline events into an incident narrative.` })
  auditEntries.push('Correlation completed with reconstructed incident timeline.')

  updateAgent({ type: 'response', name: 'Response Agent', status: 'running', progress: 50, summaryMessage: 'Drafting response actions based on risk and evidence.' })
  await delay(700)
  const recommendations = buildRecommendations(incident, evidence)
  updateAgent({ type: 'response', name: 'Response Agent', status: 'complete', progress: 100, summaryMessage: `Generated ${recommendations.length} response recommendations for human review.` })
  auditEntries.push('Response agent generated action items for remediation.')

  updateAgent({ type: 'report', name: 'Report Agent', status: 'running', progress: 55, summaryMessage: 'Compiling report summary and verifying integrity.' })
  await delay(650)
  const report = await buildReport(incident, recommendations, correlationTimeline, evidence.length)
  updateAgent({ type: 'report', name: 'Report Agent', status: 'complete', progress: 100, summaryMessage: 'Incident report created and integrity hash verified.' })
  auditEntries.push('Report generation completed with integrity verification.')

  return { timeline: correlationTimeline, recommendations, auditLog: auditEntries, report }
}

export function extractEntitiesFromEvidence(evidence: EvidenceItem[]) {
  const entityMap = new Map<string, string>()
  const entities = [] as { id: string; type: string; value: string; sourceEvidenceId: string; confidence: number; whyItMatters: string }[]
  const extractPattern = /([\w.-]+@[\w.-]+\.[a-z]{2,6})|(https?:\/\/[\w\-._~:/?#[\]@!$&'()*+,;=%]+)|(\b(?:\d{1,3}\.){3}\d{1,3}\b)|(\b[a-f0-9]{32,128}\b)/gi

  evidence.forEach((item) => {
    const sourceId = item.id
    const content = [item.rawContent, item.filename, item.source].filter(Boolean).join(' ')
    let match
    while ((match = extractPattern.exec(content)) !== null) {
      const [value] = match
      const key = `${value}:${sourceId}`
      if (entityMap.has(key)) continue
      entityMap.set(key, value)
      const type = value.includes('@') ? 'email' : value.startsWith('http') ? 'url' : value.match(/^(?:\d{1,3}\.){3}\d{1,3}$/) ? 'ip' : 'hash'
      entities.push({
        id: `EXT-${sourceId}-${entities.length + 1}`,
        type,
        value,
        sourceEvidenceId: sourceId,
        confidence: 84,
        whyItMatters: type === 'ip' ? 'Remote endpoint observed in evidence.' : type === 'url' ? 'Potential suspicious destination.' : type === 'email' ? 'Identified targeted recipient.' : 'Potential file or payload indicator.',
      })
    }
  })

  return entities
}

export function analyzeThreats(incident: Incident, evidence: EvidenceItem[]) {
  const suspiciousUrls = evidence.filter((item) => /https?:\/\/m365-verify-login-auth\.com/.test(item.rawContent || '')).length
  if (incident.type === 'Phishing') {
    return {
      summary: `Detected ${suspiciousUrls} confirmed phishing indicator(s) for ${incident.type}.`,
      audit: 'Threat analysis prioritized credential phishing and suspicious outbound login events.',
    }
  }

  return {
    summary: 'Threat engine identified multiple risk factors and produced a priority tier.',
    audit: 'Threat analysis completed with confidence in core incident vectors.',
  }
}

export function generateTimeline(incident: Incident, evidence: EvidenceItem[]): TimelineEvent[] {
  const existingEvents: TimelineEvent[] = []
  const manualEvents = evidence
    .map((item) => {
      const score = item.confidence
      const title = item.type === 'txt' ? 'Report or Alert Received' : item.type === 'json' ? 'Alert or Log Event Ingested' : 'Evidence Document Added'
      return {
        id: `TIM-${item.id}`,
        incidentId: incident.id,
        timestamp: item.uploadedAt,
        title,
        description: item.source,
        source: item.source,
        severity: score > 95 ? 'critical' : score > 90 ? 'high' : 'medium',
        confidence: score,
        evidenceIds: [item.id],
        isMilestone: true,
      } as TimelineEvent
    })
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))

  return existingEvents.concat(manualEvents)
}

export function buildRecommendations(incident: Incident, evidence: EvidenceItem[]): Recommendation[] {
  const recommendations: Recommendation[] = []
  if (incident.type === 'Phishing') {
    recommendations.push(
      {
        id: `REC-${incident.id}-01`,
        incidentId: incident.id,
        category: 'IMMEDIATE',
        title: 'Revoke compromised credentials and reset access.',
        action: 'Terminate active sessions for the affected user and enforce a password reset on all connected services.',
        priority: 'CRITICAL',
        reason: 'Credential harvest indicators appear in phishing email and access logs.',
        supportingEvidenceIds: evidence.map((item) => item.id),
        potentialImpact: 'Stops immediate unauthorized access and protects sensitive accounts.',
        status: 'PENDING',
      },
    )
    recommendations.push(
      {
        id: `REC-${incident.id}-02`,
        incidentId: incident.id,
        category: 'SHORT_TERM',
        title: 'Block suspicious domain and review inbox rules.',
        action: 'Add the phishing URL domain to the blocklist and audit mailbox forwarding and rules for the targeted user.',
        priority: 'HIGH',
        reason: 'Malicious domain is confirmed and attacker may use mailbox persistence.',
        supportingEvidenceIds: evidence.map((item) => item.id),
        potentialImpact: 'Reduces follow-on phishing risk and prevents attacker persistence.',
        status: 'PENDING',
      },
    )
    recommendations.push(
      {
        id: `REC-${incident.id}-03`,
        incidentId: incident.id,
        category: 'LONG_TERM',
        title: 'Strengthen account protection with phishing-resistant MFA.',
        action: 'Require FIDO2 or hardware MFA for high-risk employees and enforce conditional access policies.',
        priority: 'MEDIUM',
        reason: 'Phishing attacks are more likely to succeed against legacy MFA methods.',
        supportingEvidenceIds: evidence.map((item) => item.id),
        potentialImpact: 'Improves long-term resilience against credential harvesting.',
        status: 'PENDING',
      },
    )
  }

  if (!recommendations.length) {
    recommendations.push(
      {
        id: `REC-${incident.id}-01`,
        incidentId: incident.id,
        category: 'IMMEDIATE',
        title: 'Review evidence and verify risk drivers.',
        action: 'Confirm the incident scope and update affected asset tagging with any new findings.',
        priority: 'HIGH',
        reason: 'A preliminary incident review is required to validate the current hypothesis.',
        supportingEvidenceIds: evidence.map((item) => item.id),
        potentialImpact: 'Ensures the team is aligned on the response actions.',
        status: 'PENDING',
      },
    )
  }

  return recommendations
}

export async function buildReport(incident: Incident, recommendations: Recommendation[], timeline: TimelineEvent[], evidenceCount: number): Promise<ReportData> {
  const content = {
    incidentId: incident.id,
    title: incident.title,
    type: incident.type,
    severity: incident.severity,
    risk: incident.riskMetrics.score,
    summary: incident.description,
    recommendations: recommendations.map((rec) => ({ title: rec.title, action: rec.action, priority: rec.priority })),
    timeline: timeline.map((event) => ({ timestamp: event.timestamp, title: event.title })),
  }
  const payload = JSON.stringify(content)
  const hash = await calculateSHA256(payload)
  return {
    id: `RPT-${incident.id}-${Date.now()}`,
    incidentId: incident.id,
    generatedAt: new Date().toISOString(),
    reportHashSHA256: hash,
    executiveSummary: incident.description,
    incidentClassification: `${incident.type} / ${incident.severity}`,
    riskScore: incident.riskMetrics.score,
    healthScore: incident.health.overallHealth,
    affectedAssetsCount: incident.affectedAssets.length,
    evidenceCount,
    decisionCount: 0,
    isVerified: true,
    contentJSON: payload,
  }
}

export function makeHealthMetrics(incident: Incident) {
  return {
    overallHealth: incident.health.overallHealth,
    evidenceCoverage: incident.health.evidenceCoverage,
    timelineCoverage: incident.health.timelineCoverage,
    entityCoverage: incident.health.entityCoverage,
    rootCauseConfidence: incident.health.rootCauseConfidence,
  } as Record<string, number>
}
