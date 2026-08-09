export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info';
export type IncidentStatus = 'investigating' | 'triage' | 'awaiting_approval' | 'remediating' | 'resolved' | 'closed';
export type IncidentType =
  | 'Phishing'
  | 'Account Compromise'
  | 'Data Exfiltration'
  | 'Malware'
  | 'Suspicious Login'
  | 'Infrastructure Incident'
  | 'Other';

export interface AffectedAsset {
  id: string;
  name: string;
  type: 'user' | 'endpoint' | 'server' | 'database' | 'cloud_service';
  ipOrIdentifier?: string;
  status: 'compromised' | 'at_risk' | 'investigating' | 'secure';
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'analyst' | 'demo';
}

export interface ExtractedEntity {
  id: string;
  type: 'ip' | 'url' | 'email' | 'username' | 'hash' | 'domain' | 'system' | 'timestamp' | 'indicator';
  value: string;
  confidence: number; // 0 - 100
  sourceEvidenceId: string;
  whyItMatters?: string;
}

export interface EvidenceItem {
  id: string;
  incidentId: string;
  filename: string;
  type: string; // 'png' | 'pdf' | 'log' | 'json' | 'txt' | 'csv'
  sizeBytes: number;
  hashSHA256: string;
  source: string;
  uploadedAt: string;
  confidence: number;
  extractedEntities: ExtractedEntity[];
  previewUrl?: string;
  rawContent?: string;
  status: 'processing' | 'analyzed' | 'error';
}

export interface TimelineEvent {
  id: string;
  incidentId: string;
  timestamp: string;
  title: string;
  description: string;
  source: string;
  severity: Severity;
  confidence: number;
  evidenceIds: string[];
  entityIds?: string[];
  isMilestone?: boolean;
}

export interface RelationshipNode {
  id: string;
  name: string;
  type: 'incident' | 'evidence' | 'person' | 'url' | 'ip' | 'system' | 'event' | 'alert' | 'hash';
  severity?: Severity;
  metadata?: Record<string, string>;
}

export interface RelationshipLink {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  relationshipType: 'caused' | 'occurred_before' | 'affected' | 'supports' | 'originated_from' | 'related_to';
  label: string;
  confidence: 'CONFIRMED' | 'LIKELY' | 'UNCERTAIN';
  confidenceScore: number; // 0 - 100
  supportingEvidenceIds: string[];
}

export interface RiskMetrics {
  score: number; // 0 - 100
  severityContribution: number;
  impactContribution: number;
  exposureContribution: number;
  evidenceContribution: number;
  spreadContribution: number;
  label: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface IncidentHealth {
  overallHealth: number; // 0 - 100 (investigation completeness)
  evidenceCoverage: number;
  timelineCoverage: number;
  entityCoverage: number;
  rootCauseConfidence: number;
}

export interface UnknownQuestion {
  id: string;
  question: string;
  status: 'UNKNOWN' | 'NEEDS_EVIDENCE' | 'RESOLVED';
  suggestedAction?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
}

export interface EvidenceGap {
  id: string;
  gapDescription: string;
  recommendedDataSource: string;
  timeRange?: string;
  impactOnHealth: number;
}

export interface Hypothesis {
  statement: string;
  confidence: number;
  supportingEvidenceIds: string[];
  contradictingEvidenceIds: string[];
  attackPhase: string;
}

export interface Recommendation {
  id: string;
  incidentId: string;
  category: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM';
  title: string;
  action: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  reason: string;
  supportingEvidenceIds: string[];
  potentialImpact: string;
  status: 'PENDING' | 'APPROVED' | 'MODIFIED' | 'REJECTED';
}

export interface Decision {
  id: string;
  recommendationId: string;
  decision: 'APPROVED' | 'MODIFIED' | 'REJECTED';
  modifiedAction?: string;
  decidedBy: string;
  reason: string;
  timestamp: string;
}

export interface AuditLogEntry {
  id: string;
  incidentId: string;
  timestamp: string;
  actor: 'AI_AGENT' | 'HUMAN_INVESTIGATOR' | 'SYSTEM';
  actorName: string;
  action: string;
  details: string;
}

export interface ReportData {
  id: string;
  incidentId: string;
  generatedAt: string;
  reportHashSHA256: string;
  executiveSummary: string;
  incidentClassification: string;
  riskScore: number;
  healthScore: number;
  affectedAssetsCount: number;
  evidenceCount: number;
  decisionCount: number;
  isVerified: boolean;
  contentJSON: string;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  type: IncidentType;
  severity: Severity;
  status: IncidentStatus;
  createdAt: string;
  updatedAt: string;
  reportedBy: string;
  affectedAssets: AffectedAsset[];
  investigationStatus: 'not_started' | 'in_progress' | 'completed';
  riskMetrics: RiskMetrics;
  health: IncidentHealth;
  hypothesis?: Hypothesis;
  unknowns: UnknownQuestion[];
  evidenceGaps: EvidenceGap[];
  evidenceIds: string[];
  timelineEventIds: string[];
  recommendationIds: string[];
  investigationScore?: number;
}

export type AgentType = 'triage' | 'evidence' | 'threat' | 'correlation' | 'response' | 'report';

export interface AgentStatus {
  type: AgentType;
  name: string;
  status: 'idle' | 'running' | 'complete' | 'error';
  progress: number; // 0 - 100
  summaryMessage?: string;
  outputDetails?: string[];
}
