import { useState } from 'react'
import Icon from './Icon.jsx'
import { useStoredValue } from '../hooks/useStoredValue.js'

const SEMESTERS = Array.from({ length: 8 }, (_, index) => `Semester ${index + 1}`)

function PerformanceManager({ students }) {
  const [results, setResults] = useStoredValue('campusflow-academic-results', [])
  const [studentId, setStudentId] = useState(students[0]?.id || '')
  const [subject, setSubject] = useState('')
  const [semester, setSemester] = useState('Semester 1')
  const [marks, setMarks] = useState('')
  const [maximum, setMaximum] = useState('100')
  const [formError, setFormError] = useState('')

  const studentResults = results.filter((result) => !studentId || result.studentId === studentId)
  const average = studentResults.length
    ? Math.round(studentResults.reduce((total, result) => total + (result.marks / result.maximum) * 100, 0) / studentResults.length)
    : 0
  const totalMarks = studentResults.reduce((total, result) => total + Number(result.marks), 0)
  const totalMaximum = studentResults.reduce((total, result) => total + Number(result.maximum), 0)

  function saveResult(event) {
    event.preventDefault()
    const markValue = Number(marks)
    const maximumValue = Number(maximum)
    if (!studentId || !subject.trim() || !Number.isFinite(markValue) || !Number.isFinite(maximumValue) || maximumValue <= 0 || markValue < 0 || markValue > maximumValue) {
      setFormError('Choose a student and subject. Marks must be between zero and the maximum marks.')
      return
    }
    setResults((current) => [{
      id: `${studentId}-${Date.now()}`,
      studentId,
      subject: subject.trim(),
      semester,
      marks: markValue,
      maximum: maximumValue,
      recordedAt: new Date().toISOString(),
    }, ...current])
    setSubject('')
    setMarks('')
    setMaximum('100')
    setFormError('')
  }

  function removeResult(result) {
    if (!window.confirm(`Remove ${result.subject} marks for ${result.semester}?`)) return
    setResults((current) => current.filter((item) => item.id !== result.id))
  }

  return (
    <div className="page-content module-page">
      <section className="module-heading"><div><p className="eyebrow">CAMPUS TOOLS</p><h1>Academic performance</h1><p className="welcome-subtitle">Record internal assessments and review subject-wise results.</p></div><label className="module-select-field"><span>Student</span><select value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">All students</option>{students.map((student) => <option value={student.id} key={student.id}>{student.fullName}</option>)}</select></label></section>
      <section className="module-stat-grid">
        <article className="module-stat"><span className="module-stat-icon blue"><Icon name="grades" size={18} /></span><span>Assessments</span><strong>{studentResults.length}</strong></article>
        <article className="module-stat"><span className="module-stat-icon violet">%</span><span>Average score</span><strong>{average}%</strong></article>
        <article className="module-stat"><span className="module-stat-icon green">✓</span><span>Total marks</span><strong>{totalMarks} / {totalMaximum}</strong></article>
        <article className="module-stat"><span className="module-stat-icon amber"><Icon name="cap" size={18} /></span><span>Semesters recorded</span><strong>{new Set(studentResults.map((item) => item.semester)).size}</strong></article>
      </section>
      <section className="module-layout">
        <article className="panel module-panel">
          <div className="module-panel-heading"><div><h2>Record internal marks</h2><p>Add a subject result for a semester.</p></div></div>
          {students.length ? <form className="module-form" onSubmit={saveResult}>
            <label>Student<select value={studentId} onChange={(event) => setStudentId(event.target.value)} required>{students.map((student) => <option value={student.id} key={student.id}>{student.fullName}</option>)}</select></label>
            <label>Subject<input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Mathematics" required /></label>
            <label>Semester<select value={semester} onChange={(event) => setSemester(event.target.value)}>{SEMESTERS.map((item) => <option key={item}>{item}</option>)}</select></label>
            <div className="module-form-row"><label>Marks obtained<input type="number" min="0" step="0.5" value={marks} onChange={(event) => setMarks(event.target.value)} placeholder="0" required /></label><label>Maximum marks<input type="number" min="1" step="0.5" value={maximum} onChange={(event) => setMaximum(event.target.value)} required /></label></div>
            {formError && <p className="module-error" role="alert">{formError}</p>}
            <button type="submit" className="button button-primary"><Icon name="plus" size={16} /> Save result</button>
          </form> : <div className="module-empty"><Icon name="users" size={23} /><strong>No students available</strong><span>Add students before recording marks.</span></div>}
        </article>
        <article className="panel module-panel result-panel">
          <div className="module-panel-heading"><div><h2>Subject results</h2><p>{studentId ? 'Results for selected student' : 'Results for all students'}</p></div></div>
          {studentResults.length ? <div className="table-scroll"><table className="module-table"><thead><tr><th>SUBJECT / STUDENT</th><th>SEMESTER</th><th>MARKS</th><th>RESULT</th><th></th></tr></thead><tbody>
            {studentResults.map((result) => {
              const resultStudent = students.find((student) => student.id === result.studentId)
              const score = Math.round((result.marks / result.maximum) * 100)
              return <tr key={result.id}><td><strong>{result.subject}</strong><span className="table-subtext">{resultStudent?.fullName || 'Former student'}</span></td><td>{result.semester}</td><td>{result.marks} / {result.maximum}</td><td><span className={`result-pill ${score >= 40 ? 'pass' : 'needs-work'}`}>{score}%</span></td><td><button type="button" className="icon-button danger-hover" aria-label={`Remove ${result.subject} result`} onClick={() => removeResult(result)}><Icon name="trash" size={16} /></button></td></tr>
            })}
          </tbody></table></div> : <div className="module-empty"><Icon name="grades" size={23} /><strong>No marks recorded yet</strong><span>Record an internal assessment to build a performance report.</span></div>}
        </article>
      </section>
    </div>
  )
}

export default PerformanceManager
