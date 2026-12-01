import Icon from './Icon.jsx'

function StudentDetails({ student, onClose, onEdit }) {
  const formattedDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—'

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal details-modal" role="dialog" aria-modal="true" aria-labelledby="details-title">
        <div className="modal-heading"><div><span className="modal-icon"><Icon name="users" size={20} /></span><div><h2 id="details-title">Student details</h2><p>Complete enrollment and contact information.</p></div></div><button type="button" className="icon-button modal-close" aria-label="Close student details" onClick={onClose}><Icon name="close" size={20} /></button></div>
        <div className="details-profile"><div className="details-avatar">{student.fullName.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</div><div><h3>{student.fullName}</h3><span>{student.id}</span></div><span className="gender-pill female">{student.gender}</span></div>
        <div className="details-grid">
          <Detail icon="mail" label="Email address" value={student.email} />
          <Detail icon="phone" label="Phone number" value={student.phone} />
          <Detail icon="id" label="USN" value={student.usn || student.id} />
          <Detail icon="grid" label="Department" value={student.department || 'General Studies'} />
          <Detail icon="cap" label="Course" value={student.course} />
          <Detail icon="cap" label="Qualification" value={student.qualification || 'Not specified'} />
          <Detail icon="calendar" label="Date of birth" value={formattedDate(student.dateOfBirth)} />
          <Detail icon="calendar" label="Registration date" value={formattedDate(student.registrationDate)} />
          <Detail icon="grid" label="Home address" value={student.address} />
        </div>
        <div className="form-footer details-footer"><button type="button" className="button button-secondary" onClick={onClose}>Close</button><button type="button" className="button button-primary" onClick={onEdit}><Icon name="edit" size={16} /> Edit student</button></div>
      </section>
    </div>
  )
}

function Detail({ icon, label, value }) {
  return <div className="detail-item"><span className="detail-icon"><Icon name={icon} size={16} /></span><div><span>{label}</span><strong>{value || '—'}</strong></div></div>
}

export default StudentDetails
