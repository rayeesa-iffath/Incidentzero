import {
  INITIAL_INCIDENTS,
  SEEDED_EVIDENCE,
  SEEDED_TIMELINES,
  SEEDED_GRAPH_LINKS,
  SEEDED_GRAPH_NODES,
  SEEDED_RECOMMENDATIONS,
} from '../data/seededIncidents'
import type {
  AuditLogEntry,
  Decision,
  EvidenceItem,
  Incident,
  Recommendation,
  ReportData,
  RelationshipLink,
  RelationshipNode,
  TimelineEvent,
  User,
} from '../types'

const STORAGE_PREFIX = 'incidentzero:'
const STORAGE_KEYS = {
  incidents: `${STORAGE_PREFIX}incidents`,
  evidence: `${STORAGE_PREFIX}evidence`,
  timeline: `${STORAGE_PREFIX}timeline`,
  nodes: `${STORAGE_PREFIX}nodes`,
  links: `${STORAGE_PREFIX}links`,
  recommendations: `${STORAGE_PREFIX}recommendations`,
  decisions: `${STORAGE_PREFIX}decisions`,
  reports: `${STORAGE_PREFIX}reports`,
  audits: `${STORAGE_PREFIX}audits`,
  users: `${STORAGE_PREFIX}users`,
}

const INITIAL_USERS: User[] = [
  {
    id: 'USR-001',
    name: 'Incident Investigator',
    email: 'investigator@incidentzero.io',
    password: 'investigate123',
    role: 'analyst',
  },
  {
    id: 'USR-DEMO',
    name: 'Incident Demo',
    email: 'demo@incidentzero.io',
    password: 'demo1234',
    role: 'demo',
  },
]

function readJson<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : defaultValue
  } catch {
    return defaultValue
  }
}

function writeJson<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value))
}

function flatten<T>(record: Record<string, T[]>) {
  return Object.values(record).flat()
}

export function seedLocalStorageIfEmpty() {
  if (!localStorage.getItem(STORAGE_KEYS.incidents)) {
    writeJson(STORAGE_KEYS.incidents, INITIAL_INCIDENTS)
  }
  if (!localStorage.getItem(STORAGE_KEYS.evidence)) {
    writeJson(STORAGE_KEYS.evidence, flatten(SEEDED_EVIDENCE))
  }
  if (!localStorage.getItem(STORAGE_KEYS.timeline)) {
    writeJson(STORAGE_KEYS.timeline, flatten(SEEDED_TIMELINES))
  }
  if (!localStorage.getItem(STORAGE_KEYS.nodes)) {
    writeJson(STORAGE_KEYS.nodes, flatten(SEEDED_GRAPH_NODES))
  }
  if (!localStorage.getItem(STORAGE_KEYS.links)) {
    writeJson(STORAGE_KEYS.links, flatten(SEEDED_GRAPH_LINKS))
  }
  if (!localStorage.getItem(STORAGE_KEYS.recommendations)) {
    writeJson(STORAGE_KEYS.recommendations, flatten(SEEDED_RECOMMENDATIONS))
  }
  if (!localStorage.getItem(STORAGE_KEYS.decisions)) {
    writeJson(STORAGE_KEYS.decisions, [] as Decision[])
  }
  if (!localStorage.getItem(STORAGE_KEYS.reports)) {
    writeJson(STORAGE_KEYS.reports, [] as ReportData[])
  }
  if (!localStorage.getItem(STORAGE_KEYS.audits)) {
    writeJson(STORAGE_KEYS.audits, [] as AuditLogEntry[])
  }
  if (!localStorage.getItem(STORAGE_KEYS.users)) {
    writeJson(STORAGE_KEYS.users, INITIAL_USERS)
  }
}

export function loadIncidents(): Incident[] {
  return readJson(STORAGE_KEYS.incidents, INITIAL_INCIDENTS)
}

export function saveIncidents(value: Incident[]) {
  writeJson(STORAGE_KEYS.incidents, value)
}

export function loadEvidence(): EvidenceItem[] {
  return readJson(STORAGE_KEYS.evidence, flatten(SEEDED_EVIDENCE))
}

export function saveEvidence(value: EvidenceItem[]) {
  writeJson(STORAGE_KEYS.evidence, value)
}

export function loadTimeline(): TimelineEvent[] {
  return readJson(STORAGE_KEYS.timeline, flatten(SEEDED_TIMELINES))
}

export function saveTimeline(value: TimelineEvent[]) {
  writeJson(STORAGE_KEYS.timeline, value)
}

export function loadNodes(): RelationshipNode[] {
  return readJson(STORAGE_KEYS.nodes, flatten(SEEDED_GRAPH_NODES))
}

export function saveNodes(value: RelationshipNode[]) {
  writeJson(STORAGE_KEYS.nodes, value)
}

export function loadLinks(): RelationshipLink[] {
  return readJson(STORAGE_KEYS.links, flatten(SEEDED_GRAPH_LINKS))
}

export function saveLinks(value: RelationshipLink[]) {
  writeJson(STORAGE_KEYS.links, value)
}

export function loadRecommendations(): Recommendation[] {
  return readJson(STORAGE_KEYS.recommendations, flatten(SEEDED_RECOMMENDATIONS))
}

export function saveRecommendations(value: Recommendation[]) {
  writeJson(STORAGE_KEYS.recommendations, value)
}

export function loadDecisions(): Decision[] {
  return readJson(STORAGE_KEYS.decisions, [] as Decision[])
}

export function saveDecisions(value: Decision[]) {
  writeJson(STORAGE_KEYS.decisions, value)
}

export function loadReports(): ReportData[] {
  return readJson(STORAGE_KEYS.reports, [] as ReportData[])
}

export function saveReports(value: ReportData[]) {
  writeJson(STORAGE_KEYS.reports, value)
}

export function loadAuditTrail(): AuditLogEntry[] {
  return readJson(STORAGE_KEYS.audits, [] as AuditLogEntry[])
}

export function saveAuditTrail(value: AuditLogEntry[]) {
  writeJson(STORAGE_KEYS.audits, value)
}

export function loadUsers(): User[] {
  return readJson(STORAGE_KEYS.users, INITIAL_USERS)
}

export function saveUsers(value: User[]) {
  writeJson(STORAGE_KEYS.users, value)
}
