import { useCallback, useState } from 'react'
import { CloudUpload, FileText } from 'lucide-react'
import { calculateSHA256 } from '../utils/crypto'
import type { EvidenceItem } from '../types'
import { Button } from './ui/Button'

interface EvidenceUploaderProps {
  incidentId: string
  onAddEvidence: (item: EvidenceItem) => void
}

const acceptedTypes = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain', 'application/json', 'text/csv']

export default function EvidenceUploader({ incidentId, onAddEvidence }: EvidenceUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  const processFiles = useCallback(async (files: FileList | null) => {
    if (!files) return
    setUploading(true)
    const entries = Array.from(files)
      .filter((file) => acceptedTypes.includes(file.type) || file.name.match(/\.(png|jpe?g|pdf|txt|json|csv)$/i))

    for (const file of entries) {
      try {
        const arrayBuffer = await file.arrayBuffer()
        const hashSHA256 = await calculateSHA256(arrayBuffer)
        const rawContent = /^(text\/|application\/json|application\/csv)$/.test(file.type) || file.name.match(/\.(txt|json|csv)$/i)
          ? new TextDecoder().decode(arrayBuffer)
          : undefined

        const item: EvidenceItem = {
          id: `EVD-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          incidentId,
          filename: file.name,
          type: file.type || 'txt',
          sizeBytes: file.size,
          hashSHA256,
          source: 'User uploaded file',
          uploadedAt: new Date().toISOString(),
          confidence: 88,
          status: 'analyzed',
          extractedEntities: [],
          previewUrl: URL.createObjectURL(file),
          rawContent,
        }

        onAddEvidence(item)
      } catch {
        // continue on individual failures
      }
    }

    setUploading(false)
  }, [incidentId, onAddEvidence])

  return (
    <div className={`evidence-uploader ${isDragging ? 'dragging' : ''}`}>
      <div
        className="dropzone"
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          processFiles(event.dataTransfer.files)
        }}
      >
        <CloudUpload size={32} />
        <div>
          <p>Drag & drop evidence files here</p>
          <p className="hint">PNG, JPG, PDF, TXT, CSV, JSON</p>
        </div>
        <Button variant="secondary" type="button" onClick={() => document.getElementById('evidence-file-input')?.click()} disabled={uploading}>
          Upload evidence
        </Button>
        <input
          id="evidence-file-input"
          type="file"
          multiple
          hidden
          onChange={(event) => processFiles(event.target.files)}
        />
      </div>
      {uploading && <div className="upload-status">Processing evidence and verifying hash...</div>}
      <div className="upload-note">
        <FileText size={14} />
        <span>Evidence is stored locally and hashed for transparency.</span>
      </div>
    </div>
  )
}
