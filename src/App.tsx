import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import LandingPage from './components/LandingPage'
import AuthShell from './components/AuthShell'
import Dashboard from './components/Dashboard'
import InvestigationPage from './components/InvestigationPage'
import { seedLocalStorageIfEmpty, loadIncidents, loadEvidence, loadTimeline, loadRecommendations, loadNodes, loadLinks, loadDecisions, loadAuditTrail, saveIncidents, saveEvidence, saveTimeline, saveRecommendations, saveDecisions, saveAuditTrail, saveReports } from './services/storage'
import { createIncidentReportPDF } from './services/pdf'
import { runInvestigationPipeline, buildReport } from './services/ai'
import type { AuditLogEntry, Decision, EvidenceItem, Incident, Recommendation, ReportData, RelationshipLink, RelationshipNode, TimelineEvent } from './types'

function AppContent() {
  const auth = useAuth()
  const [route, setRoute] = useState(() => window.location.pathname)
  const [pendingRoute, setPendingRoute] = useState<string | null>(null)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [evidence, setEvidence] = useState<EvidenceItem[]>([])
  const [timeline, setTimeline] = useState<TimelineEvent[]>([])
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [nodes, setNodes] = useState<RelationshipNode[]>([])
  const [links, setLinks] = useState<RelationshipLink[]>([])
  const [auditTrail, setAuditTrail] = useState<AuditLogEntry[]>([])
  const [selectedIncidentId, setSelectedIncidentId] = useState('')
  const [report, setReport] = useState<ReportData | null>(null)
  const [isInvestigating, setIsInvestigating] = useState(false)
  const [agentSummary, setAgentSummary] = useState('Ready to begin investigation.')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    seedLocalStorageIfEmpty()
    const loadedIncidents = loadIncidents()
    setIncidents(loadedIncidents)
    setEvidence(loadEvidence())
    setTimeline(loadTimeline())
    setRecommendations(loadRecommendations())
    setNodes(loadNodes())
    setLinks(loadLinks())
    setAuditTrail(loadAuditTrail())
    setSelectedIncidentId(loadedIncidents[0]?.id ?? '')
    setLoading(false)
  }, [])

  useEffect(() => {
    const handlePopState = () => setRoute(window.location.pathname)
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (auth.user && route === '/') {
      navigateTo('/overview')
    }
  }, [auth.user, route])

  const navigateTo = (nextRoute: string) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState(null, '', nextRoute)
    }
    setRoute(nextRoute)
  }

  const selectedIncident = useMemo(
    () => incidents.find((incident) => incident.id === selectedIncidentId) ?? incidents[0] ?? null,
    [incidents, selectedIncidentId],
  )

  const incidentEvidence = useMemo(
    () => evidence.filter((item) => item.incidentId === selectedIncident?.id),
    [evidence, selectedIncident],
  )

  const incidentTimeline = useMemo(
    () => timeline.filter((event) => event.incidentId === selectedIncident?.id).sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    [timeline, selectedIncident],
  )

  const incidentRecommendations = useMemo(
    () => recommendations.filter((item) => item.incidentId === selectedIncident?.id),
    [recommendations, selectedIncident],
  )

  const handleSelectIncident = (incidentId: string) => {
    setSelectedIncidentId(incidentId)
  }

  const handleOpenIncident = (incidentId: string) => {
    setSelectedIncidentId(incidentId)
    setPendingRoute(null)
    navigateTo('/investigate')
  }

  const handleStartInvestigation = () => {
    if (!auth.user) {
      setPendingRoute('/investigate')
      navigateTo('/auth')
      return
    }
    if (selectedIncident) {
      navigateTo('/investigate')
    } else {
      navigateTo('/overview')
    }
  }

  const handleStartDemo = async () => {
    const success = await auth.launchDemo()
    if (success) {
      navigateTo('/overview')
    }
  }

  const handleAuthSuccess = () => {
    if (pendingRoute) {
      navigateTo(pendingRoute)
      setPendingRoute(null)
      return
    }
    navigateTo('/overview')
  }

  const handleUploadEvidence = (item: EvidenceItem) => {
    setEvidence((prev) => {
      const next = [...prev, item]
      saveEvidence(next)
      return next
    })
    if (selectedIncident) {
      const updated = incidents.map((incident) =>
        incident.id === selectedIncident.id
          ? { ...incident, evidenceIds: [...incident.evidenceIds, item.id], updatedAt: new Date().toISOString() }
          : incident,
      )
      setIncidents(updated)
      saveIncidents(updated)
    }
  }

  const handleInvestigate = async () => {
    if (!selectedIncident) return
    setIsInvestigating(true)
    setAgentSummary('Starting investigation pipeline...')

    const incidentEvidenceItems = evidence.filter((item) => item.incidentId === selectedIncident.id)
    const { timeline: newTimeline, recommendations: newRecommendations } = await runInvestigationPipeline(
      selectedIncident,
      incidentEvidenceItems,
      (status) => {
        setAgentSummary(status.summaryMessage ?? 'Processing...')
      },
    )

    const combinedTimeline = [...timeline.filter((item) => item.incidentId !== selectedIncident.id), ...newTimeline]
    setTimeline(combinedTimeline)
    saveTimeline(combinedTimeline)

    const combinedRecommendations = [...recommendations.filter((item) => item.incidentId !== selectedIncident.id), ...newRecommendations]
    setRecommendations(combinedRecommendations)
    saveRecommendations(combinedRecommendations)

    const finalReport = await buildReport(selectedIncident, newRecommendations, newTimeline, incidentEvidenceItems.length)
    setReport(finalReport)
    saveReports([finalReport])

    setIsInvestigating(false)
    setAgentSummary('Investigation complete. Review the findings below.')
  }

  const handleDecision = (recommendationId: string, decision: Decision) => {
    const existingDecisions = loadDecisions()
    const nextDecisions = [...existingDecisions, decision]
    saveDecisions(nextDecisions)

    const auditEntry: AuditLogEntry = {
      id: `AUD-${Date.now()}`,
      incidentId: selectedIncident?.id ?? '',
      timestamp: new Date().toISOString(),
      actor: 'HUMAN_INVESTIGATOR',
      actorName: 'Investigator',
      action: `${decision.decision} recommendation ${recommendationId}`,
      details: decision.reason,
    }

    const updatedAuditTrail = [...auditTrail, auditEntry]
    setAuditTrail(updatedAuditTrail)
    saveAuditTrail(updatedAuditTrail)

    const status: Recommendation['status'] = decision.decision === 'APPROVED'
      ? 'APPROVED'
      : decision.decision === 'REJECTED'
      ? 'REJECTED'
      : 'MODIFIED'

    const updated = recommendations.map((item) =>
      item.id === recommendationId
        ? { ...item, status }
        : item,
    )
    setRecommendations(updated)
    saveRecommendations(updated)
  }

  const handleGenerateReport = async () => {
    if (!selectedIncident) return
    const finalReport = await buildReport(selectedIncident, incidentRecommendations, incidentTimeline, incidentEvidence.length)
    setReport(finalReport)
    saveReports([finalReport])
  }

  const handleExportPdf = () => {
    if (!selectedIncident || !report) return
    const doc = createIncidentReportPDF(selectedIncident, incidentRecommendations, incidentTimeline, report)
    doc.save(`${selectedIncident.id}-incidentzero-report.pdf`)
  }

  if (loading) {
    return <div className="page-shell">Loading IncidentZero…</div>
  }

  return (
    <div className="app-shell">
      {route === '/' && <LandingPage onStartInvestigation={handleStartInvestigation} onStartDemo={handleStartDemo} onExplore={() => navigateTo('/overview')} />}
      {route === '/auth' && <AuthShell onSuccess={handleAuthSuccess} />}
      {route === '/overview' && selectedIncident && (
        <Dashboard
          incidents={incidents}
          selectedIncidentId={selectedIncident.id}
          onSelectIncident={handleSelectIncident}
          onOpenIncident={handleOpenIncident}
        />
      )}
      {route === '/investigate' && selectedIncident && (
        <InvestigationPage
          incident={selectedIncident}
          evidence={incidentEvidence}
          timeline={incidentTimeline}
          recommendations={incidentRecommendations}
          nodes={nodes}
          links={links}
          auditTrail={auditTrail}
          report={report ?? undefined}
          onUploadEvidence={handleUploadEvidence}
          onGenerateReport={handleGenerateReport}
          onExportPdf={handleExportPdf}
          onDecision={handleDecision}
          onInvestigate={handleInvestigate}
          isInvestigating={isInvestigating}
          agentSummary={agentSummary}
          onBack={() => navigateTo('/overview')}
          onFocusNode={() => {
            setLinks((prevLinks) => prevLinks)
          }}
        />
      )}
      {route !== '/' && route !== '/auth' && route !== '/overview' && route !== '/investigate' && (
        <div className="page-shell">
          <h1>Page not found</h1>
          <p>The route <strong>{route}</strong> is not available.</p>
          <button className="button button-ghost" type="button" onClick={() => navigateTo('/')}>Return to home</button>
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
