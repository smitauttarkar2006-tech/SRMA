import { useState } from 'react'
import Icon from './Icon.jsx'
import { useStoredValue } from '../hooks/useStoredValue.js'

function localDateString(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function AttendanceManager({ students }) {
  const [records, setRecords] = useStoredValue('campusflow-attendance', [])
  const [selectedDate, setSelectedDate] = useState(localDateString())
  const dailyRecords = records.filter((record) => record.date === selectedDate)
  const presentCount = dailyRecords.filter((record) => record.status === 'Present').length
  const absentCount = dailyRecords.filter((record) => record.status === 'Absent').length
  const percentage = students.length ? Math.round((presentCount / students.length) * 100) : 0

  function setStatus(studentId, status) {
    setRecords((current) => [
      ...current.filter((record) => record.studentId !== studentId || record.date !== selectedDate),
      ...(status ? [{ studentId, date: selectedDate, status }] : []),
    ])
  }

  function markAll(status) {
    setRecords((current) => [
      ...current.filter((record) => record.date !== selectedDate),
      ...students.map((student) => ({ studentId: student.id, date: selectedDate, status })),
    ])
  }

  return (
    <div className="page-content module-page">
      <section className="module-heading">
        <div><p className="eyebrow">CAMPUS TOOLS</p><h1>Attendance</h1><p className="welcome-subtitle">Record daily attendance and track your class participation.</p></div>
        <label className="module-date-field"><Icon name="calendar" size={17} /><span className="sr-only">Attendance date</span><input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>
      </section>
      <section className="module-stat-grid">
        <article className="module-stat"><span className="module-stat-icon blue"><Icon name="users" size={18} /></span><span>Enrolled students</span><strong>{students.length}</strong></article>
        <article className="module-stat"><span className="module-stat-icon green">✓</span><span>Present today</span><strong>{presentCount}</strong></article>
        <article className="module-stat"><span className="module-stat-icon red">×</span><span>Absent today</span><strong>{absentCount}</strong></article>
        <article className="module-stat"><span className="module-stat-icon violet">%</span><span>Attendance rate</span><strong>{percentage}%</strong></article>
      </section>
      <section className="panel module-panel">
        <div className="module-panel-heading"><div><h2>Daily register</h2><p>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p></div><div className="module-actions"><button type="button" className="button button-secondary button-small" onClick={() => markAll('Absent')}>Mark all absent</button><button type="button" className="button button-primary button-small" onClick={() => markAll('Present')}>Mark all present</button></div></div>
        {students.length ? <div className="table-scroll"><table className="module-table"><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>OVERALL RATE</th><th>STATUS</th></tr></thead><tbody>
          {students.map((student) => {
            const status = dailyRecords.find((record) => record.studentId === student.id)?.status || ''
            const studentRecords = records.filter((record) => record.studentId === student.id)
            const studentPresent = studentRecords.filter((record) => record.status === 'Present').length
            const studentRate = studentRecords.length ? Math.round((studentPresent / studentRecords.length) * 100) : 0
            return <tr key={student.id}><td><strong>{student.fullName}</strong></td><td>{student.id}</td><td><strong>{studentRecords.length ? `${studentRate}%` : '—'}</strong><span className="table-subtext">{studentRecords.length} days recorded</span></td><td><select className={`attendance-select ${status.toLowerCase()}`} aria-label={`Attendance for ${student.fullName}`} value={status} onChange={(event) => setStatus(student.id, event.target.value)}><option value="">Not marked</option><option value="Present">Present</option><option value="Absent">Absent</option></select></td></tr>
          })}
        </tbody></table></div> : <div className="module-empty"><Icon name="users" size={23} /><strong>No students to mark</strong><span>Add students in the directory first.</span></div>}
        <p className="module-footnote">Attendance is saved automatically on this device. The rate is calculated against all enrolled students for the selected date.</p>
      </section>
    </div>
  )
}

export default AttendanceManager
