import { useMemo } from 'react'
import { Sparkles } from 'lucide-react'
import type { Decision, EvidenceItem, Incident, Recommendation, ReportData, TimelineEvent, UnknownQuestion } from '../types'
import { Button } from './ui/Button'
import EvidenceUploader from './EvidenceUploader'
import IncidentCore from './IncidentCore'
import { formatShortHash } from '../utils/crypto'

interface IncidentDetailsProps {
  incident: Incident
  evidence: EvidenceItem[]
  timeline: TimelineEvent[]
  recommendations: Recommendation[]
  report?: ReportData
  unknowns: UnknownQuestion[]
  onUploadEvidence: (item: EvidenceItem) => void
  onGenerateReport: () => void
  onExportPdf: () => void
  onDecision: (recommendationId: string, decision: Decision) => void
  onInvestigate: () => void
  isInvestigating: boolean
  agentSummary: string
  onClose: () => void
}

export default function IncidentDetails({
  incident,
  evidence,
  timeline,
  recommendations,
  report,
  unknowns,
  onUploadEvidence,
  onGenerateReport,
  onExportPdf,
  onDecision,
  onInvestigate,
  isInvestigating,
  agentSummary,
  onClose,
}: IncidentDetailsProps) {
  const health = incident.health
  const score = useMemo(() => Math.round((health.evidenceCoverage + health.timelineCoverage + health.entityCoverage + health.rootCauseConfidence) / 4), [health])

  const activeRecommendations = recommendations.filter((item) => item.status !== 'REJECTED')

  return (
    <div className="details-shell">
      <div className="details-header">
        <div>
          <p className="eyebrow">Incident file</p>
          <h1>{incident.title}</h1>
          <p className="subtext">{incident.description}</p>
          <p className="agent-summary">{agentSummary}</p>
        </div>
        <div className="details-actions">
          <Button variant="secondary" onClick={onClose}>Back to overview</Button>
          <Button variant="primary" onClick={onInvestigate} disabled={isInvestigating}>{isInvestigating ? 'Investigating…' : 'Investigate'}</Button>
        </div>
      </div>

      <div className="incident-summary-grid">
        <div className="summary-card">
          <p>Incident ID</p>
          <strong>{incident.id}</strong>
        </div>
        <div className="summary-card">
          <p>Status</p>
          <strong>{incident.status.replace('_', ' ')}</strong>
        </div>
        <div className="summary-card">
          <p>Severity</p>
          <strong>{incident.severity.toUpperCase()}</strong>
        </div>
        <div className="summary-card">
          <p>Risk</p>
          <strong>{incident.riskMetrics.score}/100</strong>
        </div>
      </div>

      <div className="details-columns">
        <section className="panel panel-large">
          <div className="panel-header split">
            <div>
              <p className="eyebrow">Incident core</p>
              <h3>Evidence relationship network</h3>
            </div>
            <div className="small-pill">Health {score}%</div>
          </div>
          <IncidentCore
            nodes={[
              { id: 'N-INCIDENT', name: incident.id, type: 'incident' },
              ...incident.evidenceIds.slice(0, 4).map((id, index) => ({ id: `N-EVD-${id}`, name: `Evidence ${index + 1}`, type: 'evidence' as const })),
              { id: 'N-USER', name: incident.affectedAssets[0]?.name ?? 'User', type: 'person' },
              { id: 'N-URL', name: 'Suspicious URL', type: 'url' },
              { id: 'N-IP', name: 'Remote IP', type: 'ip' },
              { id: 'N-ALERT', name: 'Suspicious alert', type: 'alert' },
            ]}
            links={[
              { id: 'L-1', sourceNodeId: 'N-EVD-INC', targetNodeId: 'N-INCIDENT', relationshipType: 'supports', label: 'supports', confidence: 'LIKELY', confidenceScore: 80, supportingEvidenceIds: [] },
            ]}
          />
        </section>

        <section className="panel panel-compact">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Investigation score</p>
              <h3>{incident.investigationScore ?? score}% complete</h3>
            </div>
            <Sparkles size={20} />
          </div>
          <div className="metric-list">
            <div>
              <span>Evidence coverage</span>
              <strong>{health.evidenceCoverage}%</strong>
            </div>
            <div>
              <span>Timeline coverage</span>
              <strong>{health.timelineCoverage}%</strong>
            </div>
            <div>
              <span>Entity coverage</span>
              <strong>{health.entityCoverage}%</strong>
            </div>
            <div>
              <span>Root cause confidence</span>
              <strong>{health.rootCauseConfidence}%</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="details-columns">
        <section className="panel panel-medium">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Evidence</p>
              <h3>Collected artifacts</h3>
            </div>
            <span>{evidence.length} items</span>
          </div>
          <EvidenceUploader incidentId={incident.id} onAddEvidence={onUploadEvidence} />
          <div className="evidence-grid">
            {evidence.map((item) => (
              <div key={item.id} className="evidence-card">
                <div className="evidence-top">
                  <span>{item.filename}</span>
                  <span>{item.status.toUpperCase()}</span>
                </div>
                <div>
                  <p>{item.source}</p>
                  <small>{item.uploadedAt.slice(0, 10)}</small>
                </div>
                <div className="evidence-hash">
                  <strong>{item.id}</strong>
                  <small>{formatShortHash(item.hashSHA256)}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="panel panel-medium">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Timeline</p>
              <h3>Incident reconstruction</h3>
            </div>
          </div>
          <div className="timeline-list">
            {timeline.map((event) => (
              <div key={event.id} className="timeline-item">
                <div>
                  <strong>{new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
                  <p>{event.title}</p>
                </div>
                <span>{event.severity.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="details-columns">
        <section className="panel panel-medium">
          <div className="panel-header">
            <div>
              <p className="eyebrow">What we don't know</p>
              <h3>Investigation gaps</h3>
            </div>
          </div>
          <div className="unknowns-grid">
            {unknowns.map((unknown) => (
              <div key={unknown.id} className="unknown-card">
                <div className="unknown-status">{unknown.status}</div>
                <p>{unknown.question}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel panel-medium">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Recommendations</p>
              <h3>Human-approved response</h3>
            </div>
          </div>
          <div className="recommendation-list">
            {activeRecommendations.map((recommendation) => (
              <div key={recommendation.id} className="recommendation-card">
                <div className="recommendation-header">
                  <strong>{recommendation.title}</strong>
                  <span>{recommendation.priority}</span>
                </div>
                <p>{recommendation.action}</p>
                <div className="recommendation-controls">
                  <Button variant="ghost" onClick={() => onDecision(recommendation.id, { id: `DEC-${Date.now()}`, recommendationId: recommendation.id, decision: 'APPROVED', decidedBy: 'Investigator', reason: 'Validated by investigator', timestamp: new Date().toISOString() })}>
                    Approve
                  </Button>
                  <Button variant="ghost" onClick={() => onDecision(recommendation.id, { id: `DEC-${Date.now()}`, recommendationId: recommendation.id, decision: 'REJECTED', decidedBy: 'Investigator', reason: 'Not applicable at this time', timestamp: new Date().toISOString() })}>
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel panel-medium">
        <div className="panel-header split">
          <div>
            <p className="eyebrow">Report</p>
            <h3>Verified summary</h3>
          </div>
          <div>
            <Button variant="secondary" onClick={onGenerateReport}>Generate report</Button>
            <Button variant="ghost" onClick={onExportPdf} disabled={!report}>Export PDF</Button>
          </div>
        </div>
        <div className="report-card">
          <div>
            <p>Report ID</p>
            <strong>{report?.id ?? 'No report generated'}</strong>
          </div>
          <div>
            <p>Integrity</p>
            <strong>{report ? 'VERIFIED' : 'NOT GENERATED'}</strong>
          </div>
          {report && (
            <div className="report-hash">
              <span>{report.reportHashSHA256.slice(0, 16)}…</span>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
