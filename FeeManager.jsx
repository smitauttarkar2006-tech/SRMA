import { useState } from 'react'
import Icon from './Icon.jsx'
import { useStoredValue } from '../hooks/useStoredValue.js'

const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

function FeeManager({ students }) {
  const [feeRecords, setFeeRecords] = useStoredValue('campusflow-fees', [])
  const [studentId, setStudentId] = useState(students[0]?.id || '')
  const [total, setTotal] = useState('')
  const [paid, setPaid] = useState('')
  const [error, setError] = useState('')
  const currentRecord = feeRecords.find((record) => record.studentId === studentId)
  const totalFees = feeRecords.reduce((sum, record) => sum + Number(record.total), 0)
  const paidFees = feeRecords.reduce((sum, record) => sum + Number(record.paid), 0)
  const pendingFees = Math.max(totalFees - paidFees, 0)

  function saveFee(event) {
    event.preventDefault()
    const totalValue = Number(total)
    const paidValue = Number(paid)
    if (!studentId || !Number.isFinite(totalValue) || !Number.isFinite(paidValue) || totalValue < 0 || paidValue < 0 || paidValue > totalValue) {
      setError('Enter valid fee amounts. Paid fees cannot exceed the total.')
      return
    }
    const record = { studentId, total: totalValue, paid: paidValue, updatedAt: new Date().toISOString() }
    setFeeRecords((current) => [...current.filter((item) => item.studentId !== studentId), record])
    setError('')
  }

  const getStatus = (record) => Number(record.paid) >= Number(record.total) ? 'Paid' : Number(record.paid) > 0 ? 'Partial' : 'Pending'

  return (
    <div className="page-content module-page">
      <section className="module-heading"><div><p className="eyebrow">CAMPUS TOOLS</p><h1>Fee management</h1><p className="welcome-subtitle">Track each student’s total fees, payments, and outstanding balance.</p></div></section>
      <section className="module-stat-grid">
        <article className="module-stat"><span className="module-stat-icon blue"><Icon name="wallet" size={18} /></span><span>Total fees</span><strong>{currency.format(totalFees)}</strong></article>
        <article className="module-stat"><span className="module-stat-icon green">✓</span><span>Fees paid</span><strong>{currency.format(paidFees)}</strong></article>
        <article className="module-stat"><span className="module-stat-icon red">!</span><span>Pending balance</span><strong>{currency.format(pendingFees)}</strong></article>
        <article className="module-stat"><span className="module-stat-icon violet"><Icon name="users" size={18} /></span><span>Fee accounts</span><strong>{feeRecords.length}</strong></article>
      </section>
      <section className="module-layout fee-layout">
        <article className="panel module-panel">
          <div className="module-panel-heading"><div><h2>Update fee account</h2><p>Amounts are shown in Indian rupees (INR).</p></div></div>
          {students.length ? <form className="module-form" onSubmit={saveFee}>
            <label>Student<select value={studentId} onChange={(event) => {
              const nextStudentId = event.target.value
              const nextRecord = feeRecords.find((item) => item.studentId === nextStudentId)
              setStudentId(nextStudentId)
              setTotal(nextRecord ? String(nextRecord.total) : '')
              setPaid(nextRecord ? String(nextRecord.paid) : '')
              setError('')
            }}>{students.map((student) => <option value={student.id} key={student.id}>{student.fullName}</option>)}</select></label>
            <label>Total fees (₹)<input type="number" min="0" step="1" value={total} onChange={(event) => setTotal(event.target.value)} placeholder="e.g. 50000" required /></label>
            <label>Paid fees (₹)<input type="number" min="0" step="1" value={paid} onChange={(event) => setPaid(event.target.value)} placeholder="e.g. 15000" required /></label>
            {error && <p className="module-error" role="alert">{error}</p>}
            <button type="submit" className="button button-primary"><Icon name="wallet" size={16} /> {currentRecord ? 'Update fee record' : 'Save fee record'}</button>
          </form> : <div className="module-empty"><Icon name="users" size={23} /><strong>No students available</strong><span>Add students before setting up fees.</span></div>}
        </article>
        <article className="panel module-panel fee-records-panel">
          <div className="module-panel-heading"><div><h2>Student fee status</h2><p>Payment progress by student.</p></div></div>
          {feeRecords.length ? <div className="table-scroll"><table className="module-table"><thead><tr><th>STUDENT</th><th>TOTAL</th><th>PAID</th><th>PENDING</th><th>STATUS</th></tr></thead><tbody>
            {feeRecords.map((record) => {
              const recordStudent = students.find((student) => student.id === record.studentId)
              const status = getStatus(record)
              return <tr key={record.studentId}><td><strong>{recordStudent?.fullName || 'Former student'}</strong></td><td>{currency.format(record.total)}</td><td>{currency.format(record.paid)}</td><td>{currency.format(Math.max(record.total - record.paid, 0))}</td><td><span className={`fee-status ${status.toLowerCase()}`}>{status}</span></td></tr>
            })}
          </tbody></table></div> : <div className="module-empty"><Icon name="wallet" size={23} /><strong>No fee records yet</strong><span>Add a student's fee total to start tracking payments.</span></div>}
        </article>
      </section>
    </div>
  )
}

export default FeeManager
