import { ArrowRight, ShieldAlert } from 'lucide-react'
import { ResponsiveContainer, Pie as RePie, PieChart as RePieChart, Cell as ReCell, Bar as ReBar, BarChart as ReBarChart, XAxis, Tooltip } from 'recharts'
import type { Incident } from '../types'
import { Button } from './ui/Button'

interface DashboardProps {
  incidents: Incident[]
  selectedIncidentId: string
  onSelectIncident: (incidentId: string) => void
  onOpenIncident: (incidentId: string) => void
}

const severityColors: Record<string, string> = {
  critical: '#ff5d5f',
  high: '#f59e0b',
  medium: '#38bdf8',
  low: '#22c55e',
  info: '#8b5cf6',
}

export default function Dashboard({ incidents, selectedIncidentId, onSelectIncident, onOpenIncident }: DashboardProps) {
  const activeIncident = incidents.find((incident) => incident.id === selectedIncidentId) || incidents[0] || null
  const counts = incidents.reduce(
    (acc, incident) => {
      acc[incident.severity] = (acc[incident.severity] || 0) + 1
      acc[incident.status] = (acc[incident.status] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const chartData = Object.entries(counts)
    .filter(([key]) => ['critical', 'high', 'medium', 'low'].includes(key))
    .map(([name, value]) => ({ name, value }))

  const statusData = Object.entries(counts)
    .filter(([key]) => ['investigating', 'triage', 'awaiting_approval', 'remediating', 'resolved', 'closed'].includes(key))
    .map(([name, value]) => ({ name, value }))

  return (
    <div className="dashboard-shell">
      <div className="dashboard-hero">
        <div>
          <p className="eyebrow">COMMAND CENTER</p>
          <h1>Incident command center for fast, explainable response.</h1>
          <p className="subtext">Track active investigations, risk posture, and pending decisions in one focused workspace.</p>
        </div>
        {activeIncident && (
          <div className="highlight-card">
            <div className="highlight-label">Active incident</div>
            <h2>{activeIncident.title}</h2>
            <p>{activeIncident.description}</p>
            <div className="highlight-meta">
              <span>{activeIncident.type}</span>
              <span>{activeIncident.severity.toUpperCase()}</span>
              <span>{activeIncident.status.replace('_', ' ')}</span>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <section className="panel panel-compact">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Risk distribution</p>
              <h3>Severity mix</h3>
            </div>
            <ShieldAlert size={20} />
          </div>
          <div className="chart-frame">
            <ResponsiveContainer width="100%" height={220}>
              <RePieChart>
                <RePie data={chartData} dataKey="value" innerRadius={48} outerRadius={80} paddingAngle={2}>
                  {chartData.map((entry) => (
                    <ReCell key={entry.name} fill={severityColors[entry.name] ?? '#94a3b8'} />
                  ))}
                </RePie>
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="status-pill-row">
            {chartData.map((entry) => (
              <div key={entry.name} className="status-pill">
                <span style={{ background: severityColors[entry.name] }} />
                <span>{entry.name.toUpperCase()}</span>
                <strong>{entry.value}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel panel-compact">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Pending workflow</p>
              <h3>Investigation states</h3>
            </div>
            <ShieldAlert size={20} />
          </div>
          <div className="chart-frame smaller">
            <ResponsiveContainer width="100%" height={180}>
              <ReBarChart data={statusData} margin={{ left: -20, right: 0 }}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#cbd5e1' }} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <ReBar dataKey="value" radius={[6, 6, 0, 0]} fill="#38bdf8" />
              </ReBarChart>
            </ResponsiveContainer>
          </div>
          <div className="status-pill-row">
            {statusData.slice(0, 4).map((entry) => (
              <div key={entry.name} className="status-pill small">
                <span>{entry.name.replace('_', ' ')}</span>
                <strong>{entry.value}</strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel incident-list-panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Incident review</p>
            <h3>Recent incidents</h3>
          </div>
          <div>
            <Button variant="ghost" onClick={() => onOpenIncident(activeIncident?.id ?? incidents[0]?.id)}>
              Continue investigation <ArrowRight size={16} />
            </Button>
          </div>
        </div>

        <div className="incident-list">
          {incidents.map((incident) => (
            <button
              key={incident.id}
              type="button"
              className={`incident-card ${incident.id === selectedIncidentId ? 'active' : ''}`}
              onClick={() => {
                onSelectIncident(incident.id)
                onOpenIncident(incident.id)
              }}
            >
              <div>
                <span className="incident-badge">{incident.type}</span>
                <strong>{incident.title}</strong>
              </div>
              <div className="incident-footer">
                <span>{incident.severity.toUpperCase()}</span>
                <span>{incident.status.replace('_', ' ')}</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
