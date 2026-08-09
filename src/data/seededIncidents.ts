import type { Incident, EvidenceItem, TimelineEvent, RelationshipNode, RelationshipLink, Recommendation } from '../types';

export const PRIMARY_INCIDENT_ID = 'INC-2026-0941';
export const SECONDARY_INCIDENT_ID = 'INC-2026-0942';

export const SEEDED_EVIDENCE: Record<string, EvidenceItem[]> = {
  [PRIMARY_INCIDENT_ID]: [
    {
      id: 'EVD-001',
      incidentId: PRIMARY_INCIDENT_ID,
      filename: 'phishing_alert_email.eml',
      type: 'txt',
      sizeBytes: 14200,
      hashSHA256: 'a8f7c9e1204b38d91c7f40192e8042b5a8f7c9e1204b38d91c7f40192e8042b5',
      source: 'Microsoft Defender for Office 365',
      uploadedAt: '2026-08-09T09:12:04Z',
      confidence: 96,
      status: 'analyzed',
      rawContent: `From: security-update@m365-verify-login-auth.com\nTo: sarah.jenkins@company.com\nSubject: URGENT: Action Required - M365 Password Expiration\nDate: Sun, 9 Aug 2026 09:12:04 +0000\nBody: Your Microsoft 365 account requires immediate verification. Click http://m365-verify-login-auth.com/login to update your credentials immediately to avoid account suspension.`,
      extractedEntities: [
        {
          id: 'ENT-001',
          type: 'email',
          value: 'sarah.jenkins@company.com',
          confidence: 99,
          sourceEvidenceId: 'EVD-001',
          whyItMatters: 'Targeted user account receiving the phishing payload'
        },
        {
          id: 'ENT-002',
          type: 'url',
          value: 'http://m365-verify-login-auth.com/login',
          confidence: 98,
          sourceEvidenceId: 'EVD-001',
          whyItMatters: 'Malicious domain mimicking official Microsoft login screen'
        },
        {
          id: 'ENT-003',
          type: 'domain',
          value: 'm365-verify-login-auth.com',
          confidence: 95,
          sourceEvidenceId: 'EVD-001',
          whyItMatters: 'Newly registered domain (registered 2 hours prior to email)'
        }
      ]
    },
    {
      id: 'EVD-002',
      incidentId: PRIMARY_INCIDENT_ID,
      filename: 'proxy_access_log.json',
      type: 'json',
      sizeBytes: 4820,
      hashSHA256: 'c4e3b1298401a7d652ef9012bc348719c4e3b1298401a7d652ef9012bc348719',
      source: 'Zscaler Web Gateway Log',
      uploadedAt: '2026-08-09T09:15:22Z',
      confidence: 94,
      status: 'analyzed',
      rawContent: `{\n  "timestamp": "2026-08-09T09:15:22Z",\n  "client_ip": "10.0.4.12",\n  "user": "sarah.jenkins",\n  "url": "http://m365-verify-login-auth.com/login",\n  "method": "POST",\n  "http_status": 200,\n  "bytes_sent": 1420,\n  "user_agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"\n}`,
      extractedEntities: [
        {
          id: 'ENT-004',
          type: 'ip',
          value: '10.0.4.12',
          confidence: 100,
          sourceEvidenceId: 'EVD-002',
          whyItMatters: 'Internal workstation IP assigned to Sarah Jenkins'
        },
        {
          id: 'ENT-005',
          type: 'timestamp',
          value: '09:15:22',
          confidence: 100,
          sourceEvidenceId: 'EVD-002',
          whyItMatters: 'Exact moment user clicked the link and submitted POST form'
        }
      ]
    },
    {
      id: 'EVD-003',
      incidentId: PRIMARY_INCIDENT_ID,
      filename: 'aad_signin_logs.csv',
      type: 'csv',
      sizeBytes: 8910,
      hashSHA256: '7b91d204a91e804f51239c01824a719d7b91d204a91e804f51239c01824a719d',
      source: 'Entra ID Sign-in Logs',
      uploadedAt: '2026-08-09T09:21:44Z',
      confidence: 97,
      status: 'analyzed',
      rawContent: `Time,User,IP,Location,Status,MFA,App\n09:21:44,sarah.jenkins@company.com,185.220.101.5,Frankfurt DE,Success,Bypassed,Office 365 Exchange Online`,
      extractedEntities: [
        {
          id: 'ENT-006',
          type: 'ip',
          value: '185.220.101.5',
          confidence: 99,
          sourceEvidenceId: 'EVD-003',
          whyItMatters: 'Known Tor exit node IP establishing session after credential harvest'
        },
        {
          id: 'ENT-007',
          type: 'username',
          value: 'sarah.jenkins',
          confidence: 100,
          sourceEvidenceId: 'EVD-003',
          whyItMatters: 'Compromised identity used for remote login'
        }
      ]
    },
    {
      id: 'EVD-004',
      incidentId: PRIMARY_INCIDENT_ID,
      filename: 'defender_impossible_travel_alert.json',
      type: 'json',
      sizeBytes: 3120,
      hashSHA256: 'd1902847a98b1c0234918e745610819ed1902847a98b1c0234918e745610819e',
      source: 'Microsoft Sentinel Alert #89201',
      uploadedAt: '2026-08-09T09:24:00Z',
      confidence: 95,
      status: 'analyzed',
      rawContent: `{\n  "alertId": "Sentinel-89201",\n  "title": "Impossible Travel Activity Detected",\n  "severity": "HIGH",\n  "userPrincipalName": "sarah.jenkins@company.com",\n  "initialLocation": "New York, USA (10.0.4.12)",\n  "secondLocation": "Frankfurt, Germany (185.220.101.5)",\n  "deltaMinutes": 6\n}`,
      extractedEntities: [
        {
          id: 'ENT-008',
          type: 'indicator',
          value: 'Impossible Travel Anomaly',
          confidence: 95,
          sourceEvidenceId: 'EVD-004',
          whyItMatters: '6-minute delta between NY workstation and Frankfurt login proves account compromise'
        }
      ]
    },
    {
      id: 'EVD-005',
      incidentId: PRIMARY_INCIDENT_ID,
      filename: 'user_ticket_report.txt',
      type: 'txt',
      sizeBytes: 1050,
      hashSHA256: 'e891049281a029c7d41098231c9048a1e891049281a029c7d41098231c9048a1',
      source: 'IT ServiceDesk Ticket #49102',
      uploadedAt: '2026-08-09T09:31:00Z',
      confidence: 90,
      status: 'analyzed',
      rawContent: `Ticket #49102 - Reported by Sarah Jenkins\nMessage: "I received a weird email asking me to change my Microsoft 365 password. I clicked the link and entered my password, but then it gave me an error page. Now I am worried."`,
      extractedEntities: [
        {
          id: 'ENT-009',
          type: 'indicator',
          value: 'User Self-Reported Credential Entry',
          confidence: 100,
          sourceEvidenceId: 'EVD-005',
          whyItMatters: 'Direct human testimony confirming credential submission'
        }
      ]
    }
  ]
};

export const SEEDED_TIMELINES: Record<string, TimelineEvent[]> = {
  [PRIMARY_INCIDENT_ID]: [
    {
      id: 'EVT-001',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:12:04Z',
      title: 'Phishing Email Received',
      description: 'Targeted email arriving from external spoofed domain m365-verify-login-auth.com.',
      source: 'Defender for Office 365',
      severity: 'high',
      confidence: 96,
      evidenceIds: ['EVD-001'],
      isMilestone: true
    },
    {
      id: 'EVT-002',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:15:22Z',
      title: 'Malicious URL Accessed & Form Submitted',
      description: 'User sarah.jenkins clicked link and submitted HTTP POST request containing credentials.',
      source: 'Zscaler Web Gateway',
      severity: 'critical',
      confidence: 98,
      evidenceIds: ['EVD-002'],
      isMilestone: true
    },
    {
      id: 'EVT-003',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:21:44Z',
      title: 'Unauthorized Authentication Anomaly',
      description: 'Successful login session established for sarah.jenkins from IP 185.220.101.5 (Frankfurt, DE).',
      source: 'Entra ID Sign-in Logs',
      severity: 'critical',
      confidence: 97,
      evidenceIds: ['EVD-003'],
      isMilestone: true
    },
    {
      id: 'EVT-004',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:24:00Z',
      title: 'Security Alert: Impossible Travel',
      description: 'Sentinel triggered High severity alert matching 6-minute geographical jump between NY and Frankfurt.',
      source: 'Microsoft Sentinel',
      severity: 'critical',
      confidence: 95,
      evidenceIds: ['EVD-004'],
      isMilestone: true
    },
    {
      id: 'EVT-005',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:31:00Z',
      title: 'Employee Incident Report Submitted',
      description: 'Sarah Jenkins created IT Ticket #49102 reporting suspicious password reset page.',
      source: 'IT ServiceDesk',
      severity: 'medium',
      confidence: 90,
      evidenceIds: ['EVD-005']
    },
    {
      id: 'EVT-006',
      incidentId: PRIMARY_INCIDENT_ID,
      timestamp: '2026-08-09T09:32:15Z',
      title: 'IncidentZero Investigation Automated Triage',
      description: 'IncidentZero AI Orchestrator initialized evidence extraction and graph correlation.',
      source: 'IncidentZero Engine',
      severity: 'info',
      confidence: 100,
      evidenceIds: ['EVD-001', 'EVD-002', 'EVD-003', 'EVD-004', 'EVD-005']
    }
  ]
};

export const SEEDED_GRAPH_NODES: Record<string, RelationshipNode[]> = {
  [PRIMARY_INCIDENT_ID]: [
    { id: 'N-INCIDENT', name: 'INC-2026-0941', type: 'incident', severity: 'critical' },
    { id: 'N-USER', name: 'sarah.jenkins@company.com', type: 'person', severity: 'high' },
    { id: 'N-EVD1', name: 'phishing_alert_email.eml', type: 'evidence', severity: 'high' },
    { id: 'N-URL', name: 'm365-verify-login-auth.com', type: 'url', severity: 'critical' },
    { id: 'N-WORKSTATION', name: '10.0.4.12 (NY Workstation)', type: 'system', severity: 'medium' },
    { id: 'N-ATTACKER_IP', name: '185.220.101.5 (Tor Exit DE)', type: 'ip', severity: 'critical' },
    { id: 'N-ALERT', name: 'Sentinel-89201 Impossible Travel', type: 'alert', severity: 'critical' },
    { id: 'N-EVENT_LOGIN', name: 'M365 Unauthorized Session', type: 'event', severity: 'critical' }
  ]
};

export const SEEDED_GRAPH_LINKS: Record<string, RelationshipLink[]> = {
  [PRIMARY_INCIDENT_ID]: [
    {
      id: 'L-01',
      sourceNodeId: 'N-EVD1',
      targetNodeId: 'N-USER',
      relationshipType: 'affected',
      label: 'targeted user',
      confidence: 'CONFIRMED',
      confidenceScore: 99,
      supportingEvidenceIds: ['EVD-001']
    },
    {
      id: 'L-02',
      sourceNodeId: 'N-EVD1',
      targetNodeId: 'N-URL',
      relationshipType: 'related_to',
      label: 'embedded link',
      confidence: 'CONFIRMED',
      confidenceScore: 98,
      supportingEvidenceIds: ['EVD-001']
    },
    {
      id: 'L-03',
      sourceNodeId: 'N-WORKSTATION',
      targetNodeId: 'N-URL',
      relationshipType: 'caused',
      label: 'clicked link & submitted credentials',
      confidence: 'CONFIRMED',
      confidenceScore: 95,
      supportingEvidenceIds: ['EVD-002', 'EVD-005']
    },
    {
      id: 'L-04',
      sourceNodeId: 'N-ATTACKER_IP',
      targetNodeId: 'N-USER',
      relationshipType: 'caused',
      label: 'authenticated using harvested credentials',
      confidence: 'CONFIRMED',
      confidenceScore: 97,
      supportingEvidenceIds: ['EVD-003']
    },
    {
      id: 'L-05',
      sourceNodeId: 'N-ALERT',
      targetNodeId: 'N-EVENT_LOGIN',
      relationshipType: 'supports',
      label: 'triggered by impossible travel delta',
      confidence: 'CONFIRMED',
      confidenceScore: 95,
      supportingEvidenceIds: ['EVD-004']
    },
    {
      id: 'L-06',
      sourceNodeId: 'N-INCIDENT',
      targetNodeId: 'N-EVENT_LOGIN',
      relationshipType: 'related_to',
      label: 'core compromise vector',
      confidence: 'CONFIRMED',
      confidenceScore: 100,
      supportingEvidenceIds: ['EVD-003', 'EVD-004']
    }
  ]
};

export const SEEDED_RECOMMENDATIONS: Record<string, Recommendation[]> = {
  [PRIMARY_INCIDENT_ID]: [
    {
      id: 'REC-001',
      incidentId: PRIMARY_INCIDENT_ID,
      category: 'IMMEDIATE',
      title: 'Revoke Active Sessions & Reset Passwords',
      action: 'Immediately terminate all active OAuth & Entra ID sessions for sarah.jenkins@company.com and issue a temporary mandatory credential reset.',
      priority: 'CRITICAL',
      reason: 'Confirmed active session established from malicious Tor exit IP 185.220.101.5.',
      supportingEvidenceIds: ['EVD-003', 'EVD-004'],
      potentialImpact: 'Stops ongoing unauthorized access to Exchange Online and corporate OneDrive data.',
      status: 'PENDING'
    },
    {
      id: 'REC-002',
      incidentId: PRIMARY_INCIDENT_ID,
      category: 'IMMEDIATE',
      title: 'Block Malicious Attacker IP at Perimeter Firewall',
      action: 'Add IP address 185.220.101.5 to Zscaler perimeter blocklist and Azure Conditional Access location drop list.',
      priority: 'CRITICAL',
      reason: 'IP identified as Tor exit node actively conducting credential abuse.',
      supportingEvidenceIds: ['EVD-003'],
      potentialImpact: 'Prevents further authentication attempts from this specific exit node across the organization.',
      status: 'PENDING'
    },
    {
      id: 'REC-003',
      incidentId: PRIMARY_INCIDENT_ID,
      category: 'SHORT_TERM',
      title: 'Audit M365 Email Forwarding Rules & OAuth Consents',
      action: 'Run automated PowerShell audit on sarah.jenkins mailbox for new inbox rules, hidden subfolders, or newly granted OAuth app permissions.',
      priority: 'HIGH',
      reason: 'Attackers frequently establish persistence via auto-forwarding rules immediately upon access.',
      supportingEvidenceIds: ['EVD-003'],
      potentialImpact: 'Ensures no persistence mechanisms remain active.',
      status: 'PENDING'
    },
    {
      id: 'REC-004',
      incidentId: PRIMARY_INCIDENT_ID,
      category: 'SHORT_TERM',
      title: 'Sinkhole Domain & Purge Inbox Email Messages',
      action: 'Block domain m365-verify-login-auth.com in DNS filtering and soft-delete matching phishing emails from all organization inboxes.',
      priority: 'HIGH',
      reason: 'Domain hosted phishing infrastructure that may have been sent to other employees.',
      supportingEvidenceIds: ['EVD-001'],
      potentialImpact: 'Prevents other staff members from falling victim to the same campaign.',
      status: 'PENDING'
    },
    {
      id: 'REC-005',
      incidentId: PRIMARY_INCIDENT_ID,
      category: 'LONG_TERM',
      title: 'Enforce FIDO2 / Hardware Security Key MFA Policy',
      action: 'Transition high-exposure user groups from SMS/TOTP MFA to phishing-resistant FIDO2 webauthn hardware keys.',
      priority: 'MEDIUM',
      reason: 'Standard TOTP and SMS MFA can be reverse-proxied by modern phishing kits (e.g. Evilginx).',
      supportingEvidenceIds: ['EVD-001', 'EVD-003'],
      potentialImpact: 'Eliminates credential harvesting vulnerability enterprise-wide.',
      status: 'PENDING'
    }
  ]
};

export const INITIAL_INCIDENTS: Incident[] = [
  {
    id: PRIMARY_INCIDENT_ID,
    title: 'Suspicious Microsoft 365 Login',
    description: 'Targeted credential phishing email led to credential input on fraudulent domain and subsequent unauthorized authentication from a Frankfurt Tor exit node.',
    type: 'Phishing',
    severity: 'critical',
    status: 'investigating',
    createdAt: '2026-08-09T09:12:04Z',
    updatedAt: '2026-08-09T09:32:15Z',
    reportedBy: 'Microsoft Sentinel & User Report',
    affectedAssets: [
      { id: 'AST-1', name: 'sarah.jenkins@company.com', type: 'user', status: 'compromised' },
      { id: 'AST-2', name: 'NY-WKST-491', type: 'endpoint', ipOrIdentifier: '10.0.4.12', status: 'at_risk' },
      { id: 'AST-3', name: 'Exchange Online Service', type: 'cloud_service', status: 'at_risk' }
    ],
    investigationStatus: 'in_progress',
    riskMetrics: {
      score: 91,
      severityContribution: 28,
      impactContribution: 24,
      exposureContribution: 19,
      evidenceContribution: 12,
      spreadContribution: 8,
      label: 'CRITICAL'
    },
    health: {
      overallHealth: 78,
      evidenceCoverage: 73,
      timelineCoverage: 82,
      entityCoverage: 69,
      rootCauseConfidence: 81
    },
    hypothesis: {
      statement: 'Evidence indicates user sarah.jenkins@company.com received a targeted credential phishing email. Upon clicking the fraudulent URL, credentials were input and subsequently used by a remote IP (185.220.101.5) to attempt an unauthorized session.',
      confidence: 94,
      supportingEvidenceIds: ['EVD-001', 'EVD-002', 'EVD-003', 'EVD-004', 'EVD-005'],
      contradictingEvidenceIds: [],
      attackPhase: 'Initial Access & Credential Access'
    },
    unknowns: [
      {
        id: 'UNK-001',
        question: 'Was the compromised credential reused on non-SSO external services?',
        status: 'UNKNOWN',
        suggestedAction: 'Prompt Sarah Jenkins to list personal or third-party work accounts sharing this password.'
      },
      {
        id: 'UNK-002',
        question: 'Did the attacker successfully exfiltrate emails or documents during the active session?',
        status: 'NEEDS_EVIDENCE',
        suggestedAction: 'Pull Unified Audit Log (UAL) for MailItemsAccessed and FileAccessed events.'
      },
      {
        id: 'UNK-003',
        question: 'Was another internal endpoint or user targeted by the same phishing sender?',
        status: 'UNKNOWN',
        suggestedAction: 'Run message trace for m365-verify-login-auth.com across all mailboxes.'
      }
    ],
    evidenceGaps: [
      {
        id: 'GAP-001',
        gapDescription: 'Unified Audit Logs (UAL) for Exchange Online between 09:16:00 and 09:30:00 UTC.',
        recommendedDataSource: 'Microsoft Purview Audit Log Search',
        timeRange: '09:16 – 09:30 UTC',
        impactOnHealth: 12
      },
      {
        id: 'GAP-002',
        gapDescription: 'Endpoint EDR telemetry for NY-WKST-491 during browser navigation.',
        recommendedDataSource: 'Defender for Endpoint Telemetry',
        impactOnHealth: 10
      }
    ],
    evidenceIds: ['EVD-001', 'EVD-002', 'EVD-003', 'EVD-004', 'EVD-005'],
    timelineEventIds: ['EVT-001', 'EVT-002', 'EVT-003', 'EVT-004', 'EVT-005', 'EVT-006'],
    recommendationIds: ['REC-001', 'REC-002', 'REC-003', 'REC-004', 'REC-005'],
    investigationScore: 87
  },
  {
    id: SECONDARY_INCIDENT_ID,
    title: 'Suspicious Data Exfiltration to Unknown IP',
    description: 'Anomalous outbound traffic spike detected originating from DB-CLUSTER-02 sending 4.2GB encrypted payload to external host 194.26.29.112 over non-standard port 8443.',
    type: 'Data Exfiltration',
    severity: 'high',
    status: 'investigating',
    createdAt: '2026-08-09T08:45:00Z',
    updatedAt: '2026-08-09T09:10:00Z',
    reportedBy: 'Network Flow Anomaly Monitor',
    affectedAssets: [
      { id: 'AST-10', name: 'DB-CLUSTER-02', type: 'database', ipOrIdentifier: '10.0.12.88', status: 'compromised' },
      { id: 'AST-11', name: 'Customer PII Vault', type: 'database', status: 'at_risk' }
    ],
    investigationStatus: 'in_progress',
    riskMetrics: {
      score: 82,
      severityContribution: 25,
      impactContribution: 26,
      exposureContribution: 16,
      evidenceContribution: 10,
      spreadContribution: 5,
      label: 'HIGH'
    },
    health: {
      overallHealth: 71,
      evidenceCoverage: 68,
      timelineCoverage: 75,
      entityCoverage: 65,
      rootCauseConfidence: 76
    },
    hypothesis: {
      statement: 'Database backup process was hijacked or misconfigured to push raw dump directly to an untrusted external IP host.',
      confidence: 82,
      supportingEvidenceIds: [],
      contradictingEvidenceIds: [],
      attackPhase: 'Exfiltration'
    },
    unknowns: [
      {
        id: 'UNK-101',
        question: 'What specific database tables were exported in the 4.2GB transfer?',
        status: 'NEEDS_EVIDENCE',
        suggestedAction: 'Analyze MySQL query logs for SELECT INTO OUTFILE queries.'
      }
    ],
    evidenceGaps: [
      {
        id: 'GAP-101',
        gapDescription: 'Database query log audit file for 08:30:00 to 08:45:00 UTC.',
        recommendedDataSource: 'AWS RDS Performance Insights Audit Stream',
        impactOnHealth: 15
      }
    ],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: [],
    investigationScore: 75
  },
  {
    id: 'INC-2026-0943',
    title: 'Ransomware Canary Triggered on File Server',
    description: 'Canary file canary_do_not_delete.docx was modified and encrypted on FS-FINANCE-01. Automated containment isolated host.',
    type: 'Malware',
    severity: 'critical',
    status: 'remediating',
    createdAt: '2026-08-09T07:14:00Z',
    updatedAt: '2026-08-09T08:00:00Z',
    reportedBy: 'EDR Canary Guard',
    affectedAssets: [
      { id: 'AST-20', name: 'FS-FINANCE-01', type: 'server', status: 'compromised' }
    ],
    investigationStatus: 'completed',
    riskMetrics: { score: 95, severityContribution: 30, impactContribution: 30, exposureContribution: 20, evidenceContribution: 10, spreadContribution: 5, label: 'CRITICAL' },
    health: { overallHealth: 92, evidenceCoverage: 95, timelineCoverage: 90, entityCoverage: 90, rootCauseConfidence: 93 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0944',
    title: 'Exposed AWS Secret Key in Public GitHub Repo',
    description: 'GitGuardian alert triggered for key AWS_SECRET_ACCESS_KEY committed to public repository dev-utils-public.',
    type: 'Infrastructure Incident',
    severity: 'high',
    status: 'resolved',
    createdAt: '2026-08-08T18:22:00Z',
    updatedAt: '2026-08-08T19:15:00Z',
    reportedBy: 'GitGuardian Sentinel',
    affectedAssets: [{ id: 'AST-30', name: 'IAM-Dev-Deployer', type: 'cloud_service', status: 'secure' }],
    investigationStatus: 'completed',
    riskMetrics: { score: 76, severityContribution: 22, impactContribution: 20, exposureContribution: 20, evidenceContribution: 10, spreadContribution: 4, label: 'HIGH' },
    health: { overallHealth: 100, evidenceCoverage: 100, timelineCoverage: 100, entityCoverage: 100, rootCauseConfidence: 100 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0945',
    title: 'Suspicious PowerShell Encoded Command Execution',
    description: 'Base64 encoded command powershell.exe -e aW52b2tlLWV4cHJlc3Npb24... executed by web service app pool worker process.',
    type: 'Malware',
    severity: 'high',
    status: 'awaiting_approval',
    createdAt: '2026-08-08T14:10:00Z',
    updatedAt: '2026-08-09T06:00:00Z',
    reportedBy: 'CrowdStrike EDR',
    affectedAssets: [{ id: 'AST-40', name: 'WEB-PROD-04', type: 'endpoint', status: 'at_risk' }],
    investigationStatus: 'in_progress',
    riskMetrics: { score: 85, severityContribution: 26, impactContribution: 25, exposureContribution: 18, evidenceContribution: 10, spreadContribution: 6, label: 'HIGH' },
    health: { overallHealth: 80, evidenceCoverage: 80, timelineCoverage: 80, entityCoverage: 80, rootCauseConfidence: 80 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0946',
    title: 'Anomalous Admin Password Reset via Self-Service Portal',
    description: 'Password reset initiated for domain admin user privilege_root without accompanying MFA challenge.',
    type: 'Account Compromise',
    severity: 'critical',
    status: 'investigating',
    createdAt: '2026-08-08T11:05:00Z',
    updatedAt: '2026-08-08T12:00:00Z',
    reportedBy: 'Okta Identity Threat Protection',
    affectedAssets: [{ id: 'AST-50', name: 'privilege_root', type: 'user', status: 'compromised' }],
    investigationStatus: 'in_progress',
    riskMetrics: { score: 89, severityContribution: 28, impactContribution: 25, exposureContribution: 20, evidenceContribution: 10, spreadContribution: 6, label: 'CRITICAL' },
    health: { overallHealth: 75, evidenceCoverage: 70, timelineCoverage: 80, entityCoverage: 70, rootCauseConfidence: 80 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0947',
    title: 'DNS Tunneling Detected from Internal Workstation',
    description: 'High volume of high-entropy TXT DNS queries directed to unknown authoritative NS ns1.tunneling-check.xyz.',
    type: 'Data Exfiltration',
    severity: 'medium',
    status: 'investigating',
    createdAt: '2026-08-07T22:40:00Z',
    updatedAt: '2026-08-08T01:00:00Z',
    reportedBy: 'Cisco Umbrella DNS Analytics',
    affectedAssets: [{ id: 'AST-60', name: 'DEV-LAPTOP-102', type: 'endpoint', status: 'at_risk' }],
    investigationStatus: 'in_progress',
    riskMetrics: { score: 64, severityContribution: 18, impactContribution: 18, exposureContribution: 14, evidenceContribution: 10, spreadContribution: 4, label: 'MEDIUM' },
    health: { overallHealth: 65, evidenceCoverage: 60, timelineCoverage: 70, entityCoverage: 65, rootCauseConfidence: 65 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0948',
    title: 'SQL Injection Spike on Billing Checkout Endpoint',
    description: 'Automated vulnerability scanner directed 14,000 requests containing UNION SELECT statements to /api/checkout.',
    type: 'Infrastructure Incident',
    severity: 'medium',
    status: 'resolved',
    createdAt: '2026-08-07T16:15:00Z',
    updatedAt: '2026-08-07T17:30:00Z',
    reportedBy: 'Cloudflare WAF',
    affectedAssets: [{ id: 'AST-70', name: 'Billing API', type: 'cloud_service', status: 'secure' }],
    investigationStatus: 'completed',
    riskMetrics: { score: 48, severityContribution: 14, impactContribution: 12, exposureContribution: 10, evidenceContribution: 8, spreadContribution: 4, label: 'MEDIUM' },
    health: { overallHealth: 95, evidenceCoverage: 95, timelineCoverage: 95, entityCoverage: 95, rootCauseConfidence: 95 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0949',
    title: 'OAuth Consent Grant Abuse: Third-Party App "PDF-Tools-Pro"',
    description: 'Application requested full offline access to user mailboxes and OneDrive scope without admin approval.',
    type: 'Account Compromise',
    severity: 'high',
    status: 'awaiting_approval',
    createdAt: '2026-08-07T10:00:00Z',
    updatedAt: '2026-08-07T11:45:00Z',
    reportedBy: 'Microsoft Defender CASB',
    affectedAssets: [{ id: 'AST-80', name: 'Finance Mailbox Group', type: 'user', status: 'at_risk' }],
    investigationStatus: 'in_progress',
    riskMetrics: { score: 79, severityContribution: 24, impactContribution: 22, exposureContribution: 18, evidenceContribution: 10, spreadContribution: 5, label: 'HIGH' },
    health: { overallHealth: 82, evidenceCoverage: 80, timelineCoverage: 85, entityCoverage: 80, rootCauseConfidence: 83 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  },
  {
    id: 'INC-2026-0950',
    title: 'Unauthenticated Redis Server Exposed to Internet',
    description: 'Shodan alert notified internal security team that redis-cache-01 on 52.14.99.12:6379 accepts remote connection without password.',
    type: 'Infrastructure Incident',
    severity: 'low',
    status: 'closed',
    createdAt: '2026-08-06T15:30:00Z',
    updatedAt: '2026-08-06T16:00:00Z',
    reportedBy: 'External Attack Surface Management',
    affectedAssets: [{ id: 'AST-90', name: 'redis-cache-01', type: 'server', status: 'secure' }],
    investigationStatus: 'completed',
    riskMetrics: { score: 32, severityContribution: 10, impactContribution: 8, exposureContribution: 8, evidenceContribution: 4, spreadContribution: 2, label: 'LOW' },
    health: { overallHealth: 100, evidenceCoverage: 100, timelineCoverage: 100, entityCoverage: 100, rootCauseConfidence: 100 },
    unknowns: [],
    evidenceGaps: [],
    evidenceIds: [],
    timelineEventIds: [],
    recommendationIds: []
  }
];
