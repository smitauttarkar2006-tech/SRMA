import { useMemo, useState } from 'react'
import Icon from './Icon.jsx'
import StudentItem from './StudentItem.jsx'

function StudentList({ students, onAddStudent, onEditStudent, onDeleteStudent, onViewStudent }) {
  const [search, setSearch] = useState('')
  const [course, setCourse] = useState('')
  const [gender, setGender] = useState('')
  const courses = [...new Set(students.map((student) => student.course).filter(Boolean))].sort()
  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students.filter((student) => {
      const matchesSearch = !term || student.fullName.toLowerCase().includes(term) || student.email.toLowerCase().includes(term)
      return matchesSearch && (!course || student.course === course) && (!gender || student.gender === gender)
    })
  }, [students, search, course, gender])
  const hasFilters = search || course || gender

  function clearFilters() {
    setSearch('')
    setCourse('')
    setGender('')
  }

  return (
    <div className="page-content students-page">
      <section className="page-title-row">
        <div><p className="eyebrow">CAMPUS DIRECTORY</p><h1>Students</h1><p className="welcome-subtitle">Manage student records, enrollment details, and contact information.</p></div>
        <button type="button" className="button button-primary" onClick={onAddStudent}><Icon name="plus" size={18} /> Add student</button>
      </section>
      <section className="panel directory-panel">
        <div className="directory-heading"><div><h2>All students <span className="count-badge">{filteredStudents.length}</span></h2><p>A complete list of registered students</p></div><span className="directory-total">{students.length} total records</span></div>
        <div className="filter-toolbar">
          <label className="search-field"><Icon name="search" size={18} /><input type="search" placeholder="Search by name or email..." value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search students by name or email" />{search && <button type="button" aria-label="Clear search text" onClick={() => setSearch('')}><Icon name="close" size={15} /></button>}</label>
          <label className="select-field"><span className="sr-only">Filter by course</span><Icon name="filter" size={16} /><select value={course} onChange={(event) => setCourse(event.target.value)}><option value="">All courses</option>{courses.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="select-field"><span className="sr-only">Filter by gender</span><select value={gender} onChange={(event) => setGender(event.target.value)}><option value="">All genders</option><option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option></select></label>
          {hasFilters && <button type="button" className="clear-filters" onClick={clearFilters}>Clear filters</button>}
        </div>
        {filteredStudents.length ? (
          <div className="table-scroll"><table className="student-table"><thead><tr><th>STUDENT</th><th>EMAIL ADDRESS</th><th>PHONE</th><th>GENDER</th><th>COURSE</th><th>QUALIFICATION</th><th>REGISTERED</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {filteredStudents.map((student, index) => <StudentItem key={student.id} student={student} index={index} onEdit={onEditStudent} onDelete={onDeleteStudent} onView={onViewStudent} />)}
          </tbody></table></div>
        ) : (
          <div className="empty-state list-empty"><span className="empty-icon"><Icon name="search" size={22} /></span><strong>{students.length ? 'No matching students' : 'No students registered'}</strong><p>{students.length ? 'Try adjusting your search or filters.' : 'Add a student to start building your campus directory.'}</p>{students.length ? <button type="button" className="button button-secondary button-small" onClick={clearFilters}>Clear filters</button> : <button type="button" className="button button-primary button-small" onClick={onAddStudent}><Icon name="plus" size={16} /> Add student</button>}</div>
        )}
        <div className="table-footer"><span>Showing <strong>{filteredStudents.length ? 1 : 0}–{filteredStudents.length}</strong> of <strong>{filteredStudents.length}</strong> students</span><span>Records are saved on this device</span></div>
      </section>
    </div>
  )
}

export default StudentList
