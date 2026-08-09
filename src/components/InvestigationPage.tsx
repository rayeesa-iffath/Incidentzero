import { useMemo, useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Sparkles, ShieldCheck, Clock3, Layers } from 'lucide-react'
import type { AuditLogEntry, Decision, EvidenceItem, Incident, Recommendation, RelationshipLink, RelationshipNode, ReportData, TimelineEvent } from '../types'
import { Button } from './ui/Button'
import EvidenceUploader from './EvidenceUploader'
import IncidentCore from './IncidentCore'

interface InvestigationPageProps {
  incident: Incident
  evidence: EvidenceItem[]
  timeline: TimelineEvent[]
  recommendations: Recommendation[]
  nodes: RelationshipNode[]
  links: RelationshipLink[]
  auditTrail: AuditLogEntry[]
  report?: ReportData
  isInvestigating: boolean
  agentSummary: string
  onUploadEvidence: (item: EvidenceItem) => void
  onGenerateReport: () => void
  onExportPdf: () => void
  onDecision: (recommendationId: string, decision: Decision) => void
  onInvestigate: () => void
  onBack: () => void
  onFocusNode: (nodeId: string) => void
}

export default function InvestigationPage({
  incident,
  evidence,
  timeline,
  recommendations,
  nodes,
  links,
  auditTrail,
  report,
  isInvestigating,
  agentSummary,
  onUploadEvidence,
  onGenerateReport,
  onExportPdf,
  onDecision,
  onInvestigate,
  onBack,
  onFocusNode,
}: InvestigationPageProps) {
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null)
  const [showInit, setShowInit] = useState(true)
  const [initIndex, setInitIndex] = useState(0)
  const shouldReduceMotion = useReducedMotion()
  const [expandedUnknowns, setExpandedUnknowns] = useState<Record<string, boolean>>({})
  const [processingRec, setProcessingRec] = useState<Record<string, boolean>>({})
  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === focusedNodeId) ?? null,
    [focusedNodeId, nodes],
  )

  // Build a small evidenceId -> nodeId lookup using multiple heuristics.
  const evidenceToNode = useMemo(() => {
    const map: Record<string, string> = {}
    // helper to normalize EVD-001 -> EVD1
    const normalizeEvd = (eid: string) => {
      const parts = eid.split('-')
      if (parts.length === 2) return parts[0] + String(Number(parts[1]))
      return eid.replace(/-/g, '')
    }

    // map by matching node.name to evidence filename
    const nameIndex: Record<string, string> = {}
    nodes.forEach((n) => { if (n.name) nameIndex[n.name] = n.id })

    // scan evidence items
    evidence.forEach((ev) => {
      // 1) match by filename -> node.name
      if (nameIndex[ev.filename]) {
        map[ev.id] = nameIndex[ev.filename]
        return
      }

      // 2) match by normalized id in node id (e.g. EVD-001 -> N-EVD1)
      const norm = normalizeEvd(ev.id)
      const byId = nodes.find((n) => n.id.includes(norm))
      if (byId) {
        map[ev.id] = byId.id
        return
      }

      // 3) fall back to link supportingEvidenceIds to find related node
      for (const l of links) {
        if (l.supportingEvidenceIds?.includes(ev.id)) {
          // prefer source if it's an evidence-like node, else target
          const candidate = nodes.find((n) => n.id === l.sourceNodeId) ?? nodes.find((n) => n.id === l.targetNodeId)
          if (candidate) { map[ev.id] = candidate.id; break }
        }
      }
    })

    return map
  }, [evidence, nodes, links])

  useEffect(() => {
    if (!showInit) return
    const messages = [
      'INITIALIZING INVESTIGATION...',
      'CORRELATING EVIDENCE...',
      `${evidence.length} ARTIFACTS FOUND`,
      'TIMELINE RECONSTRUCTED',
      'INVESTIGATION READY',
    ]
    const t = setInterval(() => {
      setInitIndex((i) => {
        if (i >= messages.length - 1) {
          clearInterval(t)
          setTimeout(() => setShowInit(false), 450)
          return i
        }
        return i + 1
      })
    }, 560)
    return () => clearInterval(t)
  }, [showInit, evidence.length])

  const approvalRecommendations = recommendations.filter((rec) => rec.status === 'PENDING')

  return (
    <div className="investigation-shell">
      {showInit && (
        <div className="investigation-init-overlay">
          <div className="init-card">
            <div className="init-line">{['INITIALIZING INVESTIGATION...', 'CORRELATING EVIDENCE...', `${evidence.length} ARTIFACTS FOUND`, 'TIMELINE RECONSTRUCTED', 'INVESTIGATION READY'][initIndex]}</div>
            <button className="button button-ghost" onClick={() => setShowInit(false)}>Skip</button>
          </div>
        </div>
      )}
      <div className="investigation-header">
        <div>
          <button type="button" className="button button-ghost" onClick={onBack}>
            <ArrowLeft size={16} /> Back to command center
          </button>
          <p className="eyebrow">FORCE INVESTIGATION WORKSPACE</p>
          <h1>{incident.title}</h1>
          <p className="subtext">{incident.description}</p>
          <div className="highlight-meta">
            <span>{incident.type}</span>
            <span>{incident.severity.toUpperCase()}</span>
            <span>{incident.status.replace('_', ' ')}</span>
          </div>
        </div>

        <div className="investigation-actions">
          <Button variant="secondary" onClick={onInvestigate} disabled={isInvestigating}>
            {isInvestigating ? 'Running investigation...' : 'Run investigation'}
          </Button>
          <Button variant="ghost" onClick={onGenerateReport}>Refresh report</Button>
          <Button variant="primary" onClick={onExportPdf} disabled={!report}>Export PDF</Button>
        </div>
      </div>

      <div className="investigation-status-bar">
        <div className={`status-item status-primary ${isInvestigating ? 'status-active' : 'status-complete'}`}>
          {isInvestigating ? '● ANALYSIS IN PROGRESS' : '● INVESTIGATION ACTIVE'}
        </div>
        <div className="status-item">Evidence <strong>{evidence.length}</strong></div>
        <div className="status-item">Correlations <strong>{links.length}</strong></div>
        <div className="status-item">Unknowns <strong>{recommendations.filter(r=>r.status==='PENDING').length}</strong></div>
        <div className="status-item">Confidence <strong>94%</strong></div>
      </div>

      <div className="investigation-grid">
        <section className="investigation-panel investigation-left-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">CASE FILE</p>
              <h3>Incident summary & evidence</h3>
            </div>
            <span className="status-badge">{evidence.length} artifacts</span>
          </div>

          <EvidenceUploader incidentId={incident.id} onAddEvidence={onUploadEvidence} />

          <div className="panel-list">
            {evidence.map((item) => (
              <article key={item.id} className="evidence-card">
                <div className="evidence-head">
                  <div>
                    <strong>{item.filename}</strong>
                    <p>{item.source}</p>
                  </div>
                  <span>{item.status.toUpperCase()}</span>
                </div>
                <div className="evidence-meta">
                  <span>{item.type.toUpperCase()}</span>
                  <span>{new Date(item.uploadedAt).toLocaleString()}</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="investigation-panel investigation-center-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Forensic scene</p>
              <h3>3D relationship map</h3>
            </div>
            <span className="status-badge">{nodes.length} nodes</span>
          </div>

          <div className="investigation-graph">
            <IncidentCore
              nodes={nodes}
              links={links}
              selectedId={focusedNodeId ?? undefined}
              isInvestigating={isInvestigating}
              onSelectNode={(nodeId) => {
                setFocusedNodeId(nodeId)
                onFocusNode(nodeId)
              }}
            />
          </div>

          <div className="graph-inspector">
            <div className="inspector-card">
              <p className="eyebrow">Inspector</p>
              <h3>{selectedNode ? selectedNode.name : 'Select a node'}</h3>
              <p>{selectedNode ? `${selectedNode.type.toUpperCase()} — ${selectedNode.metadata?.description ?? 'Connected evidence entity.'}` : 'Click a node in the graph to inspect source, confidence, and relationships.'}</p>
              {selectedNode && (
                <div className="inspector-meta">
                  <span>Type: {selectedNode.type}</span>
                  {selectedNode.severity && <span>Severity: {selectedNode.severity}</span>}
                </div>
              )}
            </div>
            <div className="agent-summary-card">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">AI status</p>
                  <h3>Investigation assistant</h3>
                </div>
                <Sparkles size={20} />
              </div>
              <p>{agentSummary}</p>
            </div>
          </div>
        </section>

        <section className="investigation-panel investigation-right-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Intelligence summary</p>
              <h3>Recommendations & audit trail</h3>
            </div>
            <span className="status-badge">{auditTrail.length} actions</span>
          </div>

          <div className="panel-list">
            {approvalRecommendations.map((rec) => (
              <article key={rec.id} className="recommendation-card">
                <div className="recommendation-row">
                  <div>
                    <p className="recommendation-label">{rec.category}</p>
                    <strong>{rec.title}</strong>
                  </div>
                  <span>{rec.priority}</span>
                </div>
                <p>{rec.action}</p>
                <div className="recommendation-actions">
                  <Button variant="ghost" onClick={() => {
                    if (processingRec[rec.id]) return
                    setProcessingRec(prev => ({ ...prev, [rec.id]: true }))
                    try {
                      onDecision(rec.id, { id: `DEC-${Date.now()}`, recommendationId: rec.id, decision: 'APPROVED', decidedBy: 'Analyst', reason: 'Confirmed and executed.', timestamp: new Date().toISOString() })
                    } finally {
                      setProcessingRec(prev => ({ ...prev, [rec.id]: false }))
                    }
                  }} disabled={!!processingRec[rec.id]}>Approve</Button>
                  <Button variant="ghost" onClick={() => {
                    if (processingRec[rec.id]) return
                    setProcessingRec(prev => ({ ...prev, [rec.id]: true }))
                    try {
                      onDecision(rec.id, { id: `DEC-${Date.now()}`, recommendationId: rec.id, decision: 'REJECTED', decidedBy: 'Analyst', reason: 'Requires additional validation.', timestamp: new Date().toISOString() })
                    } finally {
                      setProcessingRec(prev => ({ ...prev, [rec.id]: false }))
                    }
                  }} disabled={!!processingRec[rec.id]}>Reject</Button>
                </div>
              </article>
            ))}
          </div>

          <div className="timeline-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">EVENT RECONSTRUCTION</p>
                <h3>Incident chronology</h3>
              </div>
              <Clock3 size={20} />
            </div>

            <motion.div className="timeline-rail" role="list"
              initial={shouldReduceMotion ? undefined : { opacity: 0, y: 6 }}
              animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
              transition={{ staggerChildren: shouldReduceMotion ? 0 : 0.04 }}
            >
                {timeline.map((event) => {
                  const isLinked = event.evidenceIds && event.evidenceIds.some(eid => evidenceToNode[eid] && focusedNodeId && evidenceToNode[eid] === focusedNodeId)
                  return (
                    <motion.button
                      key={event.id}
                      type="button"
                      className={`timeline-event ${isLinked ? 'linked' : ''}`}
                      onClick={() => {
                        const evIds = event.evidenceIds ?? []
                        let matchedNodeId: string | undefined
                        for (const ev of evIds) {
                          const candidate = evidenceToNode[ev]
                          if (candidate) { matchedNodeId = candidate; break }
                        }
                        if (matchedNodeId) {
                          setFocusedNodeId(matchedNodeId)
                          onFocusNode(matchedNodeId)
                        }
                      }}
                      whileHover={shouldReduceMotion ? undefined : { y: -3, boxShadow: '0 10px 30px rgba(2,6,23,0.45)' }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
                      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 6 }}
                      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
                      transition={{ duration: 0.22 }}
                    >
                      <div className="event-time">{new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      <div className="event-marker" aria-hidden />
                      <div className="event-body">
                        <strong>{event.title}</strong>
                        <p>{event.description}</p>
                        <div className="timeline-meta">
                          <span>{event.source}</span>
                          <span>{event.severity.toUpperCase()}</span>
                        </div>
                      </div>
                    </motion.button>
                  )
                })}
              </motion.div>
          </div>

          <div className="unknown-zone">
            <div className="panel-header">
              <div>
                <p className="eyebrow">UNKNOWN ZONE</p>
                <h3>Evidence gaps that prevent a complete conclusion</h3>
              </div>
            </div>
            <div className="unknown-grid">
                {(incident.unknowns && incident.unknowns.length > 0 ? incident.unknowns : [
                  { id: 'U1', question: 'DID THE ATTACKER REUSE THE COMPROMISED CREDENTIAL?', status: 'UNKNOWN' },
                  { id: 'U2', question: 'WAS DATA ACCESSED?', status: 'NEEDS_EVIDENCE' },
                ]).map((u: any) => (
                  <motion.div key={u.id} className={`unknown-probe ${expandedUnknowns[u.id] ? 'expanded' : ''}`} whileHover={shouldReduceMotion ? undefined : { scale: 1.01 }}>
                    <div className="unknown-question">? {u.question || u.gapDescription}</div>
                    <div className="unknown-meta">
                      <span className="unknown-status-pill">{u.status ?? 'UNCONFIRMED'}</span>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <button className="button button-secondary" onClick={() => { setExpandedUnknowns(prev => ({ ...prev, [u.id]: !prev[u.id] })) }} aria-expanded={!!expandedUnknowns[u.id]}>
                          {expandedUnknowns[u.id] ? 'Collapse' : 'Details'}
                        </button>
                        <button className="button button-primary" onClick={() => { onInvestigate(); }}>
                          INVESTIGATE
                        </button>
                      </div>
                    </div>
                    {expandedUnknowns[u.id] && (
                      <div className="unknown-details">
                        <p style={{ marginTop: 10, color: 'var(--text-muted)' }}>Status: {u.status ?? 'UNVERIFIED'}. This probe requires additional evidence correlation to reach a conclusion.</p>
                      </div>
                    )}
                  </motion.div>
                ))}
            </div>
          </div>

          <div className="audit-card">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Audit trail</p>
                <h3>Action history</h3>
              </div>
              <Layers size={20} />
            </div>
            <div className="audit-list">
              {auditTrail.map((audit) => (
                <div key={audit.id} className="audit-entry">
                  <strong>{audit.actorName}</strong>
                  <p>{audit.action}</p>
                  <span>{new Date(audit.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>

          {report && (
            <div className="report-card">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Incident report</p>
                  <h3>Verified summary</h3>
                </div>
                <ShieldCheck size={20} />
              </div>
              <p>{report.executiveSummary}</p>
              <div className="report-meta">
                <span>Risk score: {report.riskScore}</span>
                <span>Health: {report.healthScore}</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
