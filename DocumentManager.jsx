import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { deleteDocument, getAllDocuments, saveDocument } from '../services/documentStorage.js'

const DOCUMENT_TYPES = [
  { value: 'photo', label: 'Student photograph' },
  { value: 'identity', label: 'Identity proof' },
  { value: 'marks-card', label: 'Previous marks card' },
  { value: 'other', label: 'Other document' },
]

function DocumentManager({ students }) {
  const [studentId, setStudentId] = useState(students[0]?.id || '')
  const [kind, setKind] = useState('photo')
  const [documents, setDocuments] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let active = true
    getAllDocuments().then((items) => {
      if (active) setDocuments(items.filter((item) => item.studentId === studentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
    }).catch((storageError) => {
      if (active) setError(`Could not load documents: ${storageError.message}`)
    }).finally(() => {
      if (active) setIsLoading(false)
    })
    return () => { active = false }
  }, [studentId])

  async function uploadFiles(event) {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!studentId || files.length === 0) return
    const invalidFile = files.find((file) => !file.type.startsWith('image/') && file.type !== 'application/pdf')
    if (invalidFile) {
      setError(`${invalidFile.name} is not a supported file. Upload an image or PDF.`)
      return
    }
    const oversizedFile = files.find((file) => file.size > 10 * 1024 * 1024)
    if (oversizedFile) {
      setError(`${oversizedFile.name} exceeds the 10 MB per-file limit.`)
      return
    }
    try {
      const newDocuments = files.map((file) => ({
        id: `document-${studentId}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        studentId,
        kind,
        name: file.name,
        type: file.type,
        blob: file,
        createdAt: new Date().toISOString(),
      }))
      await Promise.all(newDocuments.map(saveDocument))
      setDocuments((current) => [...newDocuments, ...current].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
      setError('')
    } catch (storageError) {
      setError(`Could not save uploaded files: ${storageError.message}`)
    }
  }

  async function removeDocument(document) {
    if (!window.confirm(`Delete ${document.name}?`)) return
    try {
      await deleteDocument(document.id)
      setDocuments((current) => current.filter((item) => item.id !== document.id))
      setError('')
    } catch (storageError) {
      setError(`Could not delete the file: ${storageError.message}`)
    }
  }

  const formatSize = (size) => size < 1024 * 1024 ? `${Math.max(1, Math.round(size / 1024))} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`

  return (
    <div className="page-content module-page">
      <section className="module-heading"><div><p className="eyebrow">CAMPUS TOOLS</p><h1>Student documents</h1><p className="welcome-subtitle">Keep student photos, identity proof, and previous marks cards organized.</p></div><label className="module-select-field"><span>Select student</span><select value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">Choose student</option>{students.map((student) => <option value={student.id} key={student.id}>{student.fullName}</option>)}</select></label></section>
      <div className="privacy-note"><Icon name="id" size={17} /><span><strong>Private to this browser.</strong> Files are saved on this device only and are not encrypted. Use demonstration documents for project reviews; avoid storing real government ID documents on shared devices.</span></div>
      {error && <p className="module-error module-error-banner" role="alert">{error}</p>}
      <section className="panel module-panel document-panel">
        <div className="module-panel-heading"><div><h2>Upload documents</h2><p>Images and PDF files up to 10 MB each are supported.</p></div></div>
        {students.length ? <div className="document-upload-controls"><label className="module-select-field"><span>Document type</span><select value={kind} onChange={(event) => setKind(event.target.value)}>{DOCUMENT_TYPES.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label><label className="button button-primary upload-button"><Icon name="plus" size={16} /> Choose files<input type="file" accept="image/*,application/pdf" multiple onChange={uploadFiles} /></label></div> : <div className="module-empty"><Icon name="users" size={23} /><strong>No students available</strong><span>Register students before adding documents.</span></div>}
        <div className="document-list-heading"><strong>{students.find((student) => student.id === studentId)?.fullName || 'Student'} documents</strong><span>{documents.length} files</span></div>
        {isLoading ? <div className="module-empty"><span>Loading documents…</span></div> : documents.length ? <div className="document-list">
          {documents.map((document) => <DocumentRow key={document.id} document={document} onDelete={removeDocument} formatSize={formatSize} />)}
        </div> : <div className="module-empty document-empty"><Icon name="file" size={23} /><strong>No documents uploaded</strong><span>Choose a document type and upload an image or PDF.</span></div>}
      </section>
    </div>
  )
}

function DocumentRow({ document, onDelete, formatSize }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setUrl(reader.result)
    }
    reader.readAsDataURL(document.blob)
    return () => reader.abort()
  }, [document.blob])

  const typeLabel = DOCUMENT_TYPES.find((item) => item.value === document.kind)?.label || document.kind

  return <article className="document-row"><span className="document-icon"><Icon name={document.type === 'application/pdf' ? 'file' : 'id'} size={19} /></span><div className="document-copy"><strong>{document.name}</strong><span>{typeLabel} · {formatSize(document.blob.size)} · {new Date(document.createdAt).toLocaleDateString()}</span></div><a className="icon-button" href={url || undefined} target="_blank" rel="noreferrer" aria-label={`View ${document.name}`} title="View or download"><Icon name="eye" size={17} /></a><button type="button" className="icon-button danger-hover" aria-label={`Delete ${document.name}`} onClick={() => onDelete(document)}><Icon name="trash" size={16} /></button></article>
}

export default DocumentManager
