import Icon from './Icon.jsx'
import { COURSE_OPTIONS } from '../constants.js'

function formatDate(date) {
  if (!date) return '—'
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function initials(name) {
  return name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
}

function Dashboard({ students, onAddStudent, onViewStudents, onViewStudent }) {
  const maleCount = students.filter((student) => student.gender === 'Male').length
  const femaleCount = students.filter((student) => student.gender === 'Female').length
  const recentStudents = [...students].sort((a, b) => b.registrationDate.localeCompare(a.registrationDate)).slice(0, 5)
  const now = new Date()
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 18 ? 'Good afternoon' : 'Good evening'
  const today = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">{today.toUpperCase()}</p>
          <h1>{greeting}, Jordan <span className="wave">✦</span></h1>
          <p className="welcome-subtitle">Here’s what’s happening across your campus today.</p>
        </div>
        <button type="button" className="button button-primary" onClick={onAddStudent}><Icon name="plus" size={18} /> Add student</button>
      </section>

      <section className="stats-grid" aria-label="Student statistics">
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon blue"><Icon name="users" size={19} /></span><span className="stat-kicker">ALL TIME</span></div>
          <p className="stat-label">Total students</p><div className="stat-value">{students.length.toLocaleString()}</div>
          <p className="stat-caption"><span className="caption-dot blue-dot" /> Enrolled records</p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon violet"><span className="gender-symbol">♂</span></span><span className="stat-kicker">ENROLLED</span></div>
          <p className="stat-label">Male students</p><div className="stat-value">{maleCount.toLocaleString()}</div>
          <p className="stat-caption"><span className="caption-dot violet-dot" /> Across all courses</p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon rose"><span className="gender-symbol">♀</span></span><span className="stat-kicker">ENROLLED</span></div>
          <p className="stat-label">Female students</p><div className="stat-value">{femaleCount.toLocaleString()}</div>
          <p className="stat-caption"><span className="caption-dot rose-dot" /> Across all courses</p>
        </article>
        <article className="stat-card">
          <div className="stat-top"><span className="stat-icon green"><Icon name="cap" size={19} /></span><span className="stat-kicker">ACTIVE</span></div>
          <p className="stat-label">Total courses</p><div className="stat-value">{COURSE_OPTIONS.length.toLocaleString()}</div>
          <p className="stat-caption"><span className="caption-dot green-dot" /> Available for enrollment</p>
        </article>
      </section>

      <section className="dashboard-lower">
        <article className="panel recent-panel">
          <div className="panel-heading"><div><h2>Recently registered</h2><p>Your newest student enrollments</p></div><button type="button" className="text-button" onClick={onViewStudents}>View all <Icon name="chevron" size={15} /></button></div>
          {recentStudents.length ? (
            <div className="recent-list">
              {recentStudents.map((student, index) => (
                <button type="button" className="recent-row" key={student.id} onClick={() => onViewStudent(student)}>
                  <span className={`student-avatar avatar-color-${index % 5}`}>{initials(student.fullName)}</span>
                  <span className="recent-person"><strong>{student.fullName}</strong><span>{student.email}</span></span>
                  <span className="recent-course">{student.course}</span>
                  <span className="recent-date">{formatDate(student.registrationDate)}</span>
                  <Icon name="chevron" size={16} className="recent-chevron" />
                </button>
              ))}
            </div>
          ) : <div className="empty-state"><span className="empty-icon"><Icon name="users" size={22} /></span><strong>No students yet</strong><p>Add your first student to see recent registrations here.</p><button type="button" className="button button-primary button-small" onClick={onAddStudent}><Icon name="plus" size={16} /> Add student</button></div>}
        </article>

        <aside className="panel quick-panel">
          <span className="quick-illustration"><Icon name="cap" size={26} /></span>
          <p className="eyebrow">QUICK ACTION</p>
          <h2>Grow your campus community</h2>
          <p className="quick-description">Register a new student and keep all their details organized in one place.</p>
          <button type="button" className="button button-primary quick-action" onClick={onAddStudent}>Register a student <Icon name="chevron" size={17} /></button>
          <div className="quick-footnote"><Icon name="calendar" size={15} /> Student records save automatically</div>
        </aside>
      </section>
    </div>
  )
}

export default Dashboard
