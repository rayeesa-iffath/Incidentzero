import jsPDF from 'jspdf'
import type { Incident, Recommendation, TimelineEvent, ReportData } from '../types'

export function createIncidentReportPDF(
  incident: Incident,
  recommendations: Recommendation[],
  timeline: TimelineEvent[],
  report: ReportData,
) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const margin = 36
  let y = 42

  doc.setFillColor(10, 12, 18)
  doc.rect(0, 0, 595, 842, 'F')
  doc.setTextColor('#e8eef8')
  doc.setFontSize(24)
  doc.text('IncidentZero Report', margin, y)
  y += 32
  doc.setFontSize(12)
  doc.text(`Report ID: ${report.id}`, margin, y)
  doc.text(`Incident ID: ${incident.id}`, margin + 280, y)
  y += 20
  doc.text(`Generated: ${new Date(report.generatedAt).toLocaleString()}`, margin, y)
  y += 30

  doc.setFontSize(16)
  doc.text('Executive Summary', margin, y)
  y += 18
  doc.setFontSize(11)
  doc.text(report.executiveSummary, margin, y, { maxWidth: 523 })
  y += 46

  doc.setFontSize(14)
  doc.text('Incident Classification', margin, y)
  y += 18
  doc.setFontSize(11)
  doc.text(report.incidentClassification, margin, y)
  y += 24

  doc.setFontSize(14)
  doc.text('Risk Score', margin, y)
  y += 18
  doc.setFontSize(11)
  doc.text(`${report.riskScore}/100`, margin, y)
  y += 28

  doc.setFontSize(14)
  doc.text('Timeline', margin, y)
  y += 18
  timeline.slice(0, 6).forEach((event) => {
    doc.setFontSize(11)
    doc.text(`• [${new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}] ${event.title}`, margin, y, { maxWidth: 523 })
    y += 16
    if (y > 760) {
      doc.addPage()
      y = 42
    }
  })
  y += 12

  doc.setFontSize(14)
  doc.text('Recommendations', margin, y)
  y += 18
  recommendations.slice(0, 5).forEach((rec) => {
    doc.setFontSize(11)
    doc.text(`• ${rec.title} (${rec.priority})`, margin, y, { maxWidth: 523 })
    y += 16
    if (y > 760) {
      doc.addPage()
      y = 42
    }
  })
  y += 24

  doc.setFontSize(12)
  doc.text('Report Integrity', margin, y)
  y += 18
  doc.setFontSize(10)
  doc.text(`SHA-256: ${report.reportHashSHA256}`, margin, y, { maxWidth: 523 })

  return doc
}
