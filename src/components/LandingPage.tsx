import { /* motion */ } from 'framer-motion'
import { ShieldAlert } from 'lucide-react'
import type { MouseEventHandler } from 'react'

interface LandingPageProps {
  onStartInvestigation: MouseEventHandler<HTMLButtonElement>
  onStartDemo: MouseEventHandler<HTMLButtonElement>
  onExplore: MouseEventHandler<HTMLButtonElement>
}

const pipelineStages = [
  { title: 'TRIAGE', detail: 'Classify and score the incident.' },
  { title: 'EVIDENCE', detail: 'Extract entities and verify artifacts.' },
  { title: 'THREAT', detail: 'Assess suspicious indicators.' },
  { title: 'CORRELATION', detail: 'Build the probable incident chain.' },
  { title: 'RESPONSE', detail: 'Recommend human-approved actions.' },
  { title: 'REPORT', detail: 'Record findings with verifiable integrity.' },
]

export default function LandingPage({ onStartInvestigation, onExplore }: LandingPageProps) {
  return (
    <div className="landing-page">
      <section className="hero-panel forensic-hero">
        <div className="hero-copy">
          <p className="eyebrow">INCIDENTZERO</p>
          <h1>
            TRACE THE INCIDENT.
            <br />
            UNDERSTAND THE STORY.
            <br />
            TAKE CONTROL.
          </h1>
          <p className="hero-text">A forensic investigation workspace that turns fragmented evidence into a connected incident story.</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={onStartInvestigation}>START INVESTIGATION</button>
            <button className="button button-secondary" onClick={onExplore}>EXPLORE INCIDENT</button>
          </div>
        </div>

        <div className="hero-scene" aria-hidden>
          <div className="scan-line" />
          <div className="forensic-fragments">
            {['EVIDENCE_004', '09:21:43 UTC', 'AUTH_EVENT', 'HASH VERIFIED', 'IP CORRELATED', 'RISK +18'].map((txt, i) => (
              <span key={i} className={`bg-frag frag-${i + 1}`}>{txt}</span>
            ))}
          </div>
          <div className="system-ready">● SYSTEM READY</div>
        </div>
      </section>

      <section className="section-panel section-fragments">
        <div className="section-copy">
          <p className="eyebrow">EVIDENCE</p>
          <h2>THE CLUES ARE THERE. THEY&apos;RE JUST NOT CONNECTED.</h2>
          <p>IncidentZero gathers email, URLs, credentials, login anomalies and alerts to reveal the full attack path.</p>
          <button className="button button-ghost" onClick={onExplore}>EXPLORE THE INCIDENT</button>
        </div>
        <div className="pipeline-visual">
          <div className="pipeline-list">
            <div className="pipeline-step">
              <span>EMAIL</span>
              <span className="pipeline-arrow">↓</span>
            </div>
            <div className="pipeline-step">URL</div>
            <div className="pipeline-step">CREDENTIAL EVENT</div>
            <div className="pipeline-step">LOGIN ANOMALY</div>
            <div className="pipeline-step">ALERT</div>
          </div>
          <div className="pipeline-connector">
            <div className="connector-line" />
            <div className="connector-highlight" />
          </div>
        </div>
      </section>

      <section className="section-panel section-engine">
        <div className="section-copy compact">
          <p className="eyebrow">INVESTIGATION ENGINE</p>
          <h2>A focused chain of AI-assisted inquiry.</h2>
          <p>Every stage activates in sequence and retains human control.</p>
        </div>
        <div className="engine-pipeline">
          {pipelineStages.map((stage, index) => (
            <div key={stage.title} className="engine-step">
              <div className="engine-step-index">{index + 1}</div>
              <div>
                <strong>{stage.title}</strong>
                <p>{stage.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section-panel section-human-loop">
        <div className="section-copy">
          <p className="eyebrow">HUMAN IN THE LOOP</p>
          <h2>AI investigates. Humans decide.</h2>
          <p>IncidentZero proposes response actions, but the investigator retains approval and edit control.</p>
        </div>
        <div className="recommendation-card">
          <div className="recommendation-row">
            <ShieldAlert size={24} />
            <div>
              <p className="recommendation-label">AI Recommendation</p>
              <strong>Revoke affected sessions.</strong>
            </div>
          </div>
          <div className="recommendation-actions">
            <button className="button button-secondary">APPROVE</button>
            <button className="button button-ghost">MODIFY</button>
            <button className="button button-ghost">REJECT</button>
          </div>
        </div>
      </section>

      <section className="section-panel section-unknowns">
        <div className="section-copy">
          <p className="eyebrow">UNKNOWN ZONE</p>
          <h2>WHAT WE DON&apos;T KNOW</h2>
          <p>Questions that remain unanswered are surfaced so the investigation stays honest and actionable.</p>
        </div>
        <div className="unknown-grid">
          {['Was the credential reused elsewhere?', 'Did the attacker successfully authenticate?', 'Was another device affected?'].map((question) => (
            <div key={question} className="unknown-card">
              <div className="unknown-status">UNKNOWN</div>
              <p>{question}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-panel section-final-cta">
        <div className="final-copy">
          <p>FROM CHAOS</p>
          <h2>TO CLARITY.</h2>
          <p>IncidentZero surfaces a complete incident story, not just alerts.</p>
          <button className="button button-primary" onClick={onStartInvestigation}>START INVESTIGATION</button>
        </div>
      </section>
    </div>
  )
}
