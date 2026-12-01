import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import Icon from './Icon.jsx'
import { getAllDocuments, saveDocument } from '../services/documentStorage.js'

function IdCardManager({ students }) {
  const [studentId, setStudentId] = useState(students[0]?.id || '')
  const [qrCode, setQrCode] = useState('')
  const [photoState, setPhotoState] = useState({ studentId: '', url: '' })
  const [photoVersion, setPhotoVersion] = useState(0)
  const [error, setError] = useState('')
  const student = students.find((item) => item.id === studentId)
  const photoUrl = photoState.studentId === studentId ? photoState.url : ''

  useEffect(() => {
    let active = true
    QRCode.toDataURL(JSON.stringify({ usn: student?.usn || student?.id, name: student?.fullName }), { width: 180, margin: 1, color: { dark: '#17233d', light: '#ffffff' } })
      .then((url) => { if (active) setQrCode(url) })
      .catch((qrError) => { if (active) setError(`Could not create QR code: ${qrError.message}`) })
    return () => { active = false }
  }, [student])

  useEffect(() => {
    let active = true
    let objectUrl = ''
    if (!student) return undefined

    getAllDocuments().then((documents) => {
      const photo = documents
        .filter((document) => document.studentId === student.id && document.kind === 'photo')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
      if (active && photo) {
        objectUrl = URL.createObjectURL(photo.blob)
        setPhotoState({ studentId: student.id, url: objectUrl })
      } else if (active) {
        setPhotoState({ studentId: student.id, url: '' })
      }
    }).catch((storageError) => {
      if (active) setError(`Could not load student photo: ${storageError.message}`)
    })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [student, photoVersion])

  async function uploadPhoto(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !student) return
    if (!file.type.startsWith('image/')) {
      setError('Choose an image file for the student photograph.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Student photographs must be smaller than 5 MB.')
      return
    }
    try {
      await saveDocument({
        id: `photo-${student.id}-${Date.now()}`,
        studentId: student.id,
        kind: 'photo',
        name: file.name,
        type: file.type,
        blob: file,
        createdAt: new Date().toISOString(),
      })
      setPhotoVersion((version) => version + 1)
      setError('')
    } catch (storageError) {
      setError(`Could not save the photo: ${storageError.message}`)
    }
  }

  return (
    <div className="page-content module-page">
      <section className="module-heading"><div><p className="eyebrow">CAMPUS TOOLS</p><h1>Digital student ID cards</h1><p className="welcome-subtitle">Create a printable campus ID with a student photo and scannable QR code.</p></div><label className="module-select-field"><span>Select student</span><select value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">Choose student</option>{students.map((item) => <option value={item.id} key={item.id}>{item.fullName}</option>)}</select></label></section>
      {error && <p className="module-error module-error-banner" role="alert">{error}</p>}
      {student ? <section className="id-card-workspace">
        <article className="digital-id-card" id="digital-student-card">
          <div className="id-card-top"><span className="id-card-brand-mark"><Icon name="cap" size={18} /></span><div><strong>NORTHSTAR COLLEGE</strong><span>STUDENT IDENTIFICATION</span></div><span className="id-card-status">ACTIVE</span></div>
          <div className="id-card-content">
            {photoUrl ? <img className="id-card-photo" src={photoUrl} alt={`${student.fullName} student portrait`} /> : <div className="id-card-photo id-card-placeholder">{student.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div>}
            <div className="id-card-student"><p className="eyebrow">STUDENT NAME</p><h2>{student.fullName}</h2><div className="id-card-meta"><span>USN</span><strong>{student.usn || student.id}</strong></div><div className="id-card-meta"><span>DEPARTMENT</span><strong>{student.department || 'General Studies'}</strong></div><div className="id-card-meta"><span>PROGRAM</span><strong>{student.course}</strong></div></div>
            {qrCode && <img className="id-card-qr" src={qrCode} alt={`QR code for ${student.fullName}`} />}
          </div>
          <div className="id-card-footer"><span>STUDENT • KEEP THIS CARD WITH YOU</span><span>{student.id}</span></div>
        </article>
        <aside className="panel id-card-tools"><span className="module-stat-icon blue"><Icon name="id" size={19} /></span><h2>Your student ID is ready</h2><p>Upload a clear student photograph, then print the card or download the QR code for digital identification.</p><label className="button button-secondary photo-upload-button"><Icon name="plus" size={16} /> {photoUrl ? 'Replace student photo' : 'Upload student photo'}<input type="file" accept="image/*" onChange={uploadPhoto} /></label><button type="button" className="button button-primary" onClick={() => window.print()}><Icon name="file" size={16} /> Print ID card</button>{qrCode && <a className="button button-secondary" href={qrCode} download={`${student.usn || student.id}-qr.png`}>Download QR code</a>}<p className="id-card-hint">The QR contains the student USN and name only.</p></aside>
      </section> : <div className="panel module-empty id-empty"><Icon name="id" size={23} /><strong>No students available</strong><span>Register a student to create an ID card.</span></div>}
    </div>
  )
}

export default IdCardManager
