import Icon from './Icon.jsx'

function initials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

function StudentItem({ student, index, onEdit, onDelete, onView }) {
  const formattedDate = student.registrationDate
    ? new Date(`${student.registrationDate}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

  return (
    <tr>
      <td><span className={`table-person-avatar avatar-color-${index % 5}`}>{initials(student.fullName)}</span><span className="student-name-cell"><strong>{student.fullName}</strong><span>{student.id}</span></span></td>
      <td><span className="email-cell">{student.email}</span></td>
      <td>{student.phone}</td>
      <td><span className={`gender-pill ${student.gender.toLowerCase()}`}>{student.gender}</span></td>
      <td><span className="course-cell">{student.course}</span></td>
      <td><span className="course-cell">{student.qualification || 'Not specified'}</span></td>
      <td>{formattedDate}</td>
      <td><div className="row-actions">
        <button type="button" className="icon-button" aria-label={`View ${student.fullName}`} title="View details" onClick={() => onView(student)}><Icon name="eye" size={17} /></button>
        <button type="button" className="icon-button" aria-label={`Edit ${student.fullName}`} title="Edit student" onClick={() => onEdit(student)}><Icon name="edit" size={16} /></button>
        <button type="button" className="icon-button danger-hover" aria-label={`Delete ${student.fullName}`} title="Delete student" onClick={() => onDelete(student)}><Icon name="trash" size={16} /></button>
      </div></td>
    </tr>
  )
}

export default StudentItem
