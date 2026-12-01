import { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard.jsx'
import Sidebar from './components/Sidebar.jsx'
import StudentDetails from './components/StudentDetails.jsx'
import StudentForm from './components/StudentForm.jsx'
import StudentList from './components/StudentList.jsx'
import AttendanceManager from './components/AttendanceManager.jsx'
import PerformanceManager from './components/PerformanceManager.jsx'
import IdCardManager from './components/IdCardManager.jsx'
import FeeManager from './components/FeeManager.jsx'
import NotificationCenter from './components/NotificationCenter.jsx'
import DocumentManager from './components/DocumentManager.jsx'
import { useStoredValue } from './hooks/useStoredValue.js'
import './App.css'

const STORAGE_KEY = 'campusflow-students'
const activePageLabels = {
  dashboard: 'Dashboard',
  students: 'Students',
  attendance: 'Attendance',
  academics: 'Academic performance',
  'id-cards': 'Student ID cards',
  fees: 'Fee management',
  notifications: 'Notifications',
  documents: 'Documents',
}

const sampleStudents = [
  { id: 'STU-2026-001', usn: 'USN-2026-001', fullName: 'Olivia Rhye', email: 'olivia.rhye@example.com', phone: '9876543210', gender: 'Female', dateOfBirth: '2003-04-12', qualification: 'Higher Secondary Certificate', course: 'Computer Science', department: 'Computing & IT', address: '24 Park Avenue, New York', registrationDate: '2026-11-28' },
  { id: 'STU-2026-002', usn: 'USN-2026-002', fullName: 'Phoenix Baker', email: 'phoenix.baker@example.com', phone: '9876543211', gender: 'Male', dateOfBirth: '2002-09-25', qualification: 'Associate Degree', course: 'Business Administration', department: 'Business', address: '18 Lake Street, Austin', registrationDate: '2026-11-26' },
  { id: 'STU-2026-003', usn: 'USN-2026-003', fullName: 'Lana Steiner', email: 'lana.steiner@example.com', phone: '9876543212', gender: 'Female', dateOfBirth: '2004-01-08', qualification: 'High School Diploma', course: 'Graphic Design', department: 'Design', address: '6 Hill Road, Portland', registrationDate: '2026-11-23' },
  { id: 'STU-2026-004', usn: 'USN-2026-004', fullName: 'Demi Wilkinson', email: 'demi.wilkinson@example.com', phone: '9876543213', gender: 'Female', dateOfBirth: '2003-07-19', qualification: 'A-Levels', course: 'Data Science', department: 'Computing & IT', address: '52 Cedar Lane, Denver', registrationDate: '2026-11-20' },
  { id: 'STU-2026-005', usn: 'USN-2026-005', fullName: 'Candice Wu', email: 'candice.wu@example.com', phone: '9876543214', gender: 'Male', dateOfBirth: '2002-12-03', qualification: 'High School Diploma', course: 'Computer Science', department: 'Computing & IT', address: '11 Market Street, Seattle', registrationDate: '2026-11-18' },
]

function readStudents() {
  const savedStudents = localStorage.getItem(STORAGE_KEY)
  if (savedStudents === null) return sampleStudents

  try {
    const parsedStudents = JSON.parse(savedStudents)
    if (Array.isArray(parsedStudents)) {
      return parsedStudents.map((student) => {
        const sampleStudent = sampleStudents.find((sample) => sample.id === student.id)
        return {
          ...student,
          qualification: student.qualification || sampleStudent?.qualification || 'Not specified',
          usn: student.usn || sampleStudent?.usn || student.id.replace(/^STU-/, 'USN-'),
          department: student.department || sampleStudent?.department || 'General Studies',
        }
      })
    }
    console.error('Saved student data was not a list. Loading demonstration records instead.')
  } catch (error) {
    console.error('Could not read saved student data. Loading demonstration records instead.', error)
  }
  return sampleStudents
}

function App() {
  const [students, setStudents] = useState(readStudents)
  const [activePage, setActivePage] = useState('dashboard')
  const [notifications, setNotifications] = useStoredValue('campusflow-notifications', [])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students))
  }, [students])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timeout)
  }, [toast])

  function openAddForm() {
    setEditingStudent(null)
    setIsFormOpen(true)
  }

  function openEditForm(student) {
    setSelectedStudent(null)
    setEditingStudent(student)
    setIsFormOpen(true)
  }

  function saveStudent(student) {
    if (editingStudent) {
      setStudents((current) => current.map((item) => item.id === student.id ? student : item))
      setToast('Student details updated successfully.')
    } else {
      setStudents((current) => [student, ...current])
      setNotifications((current) => [{
        id: `registration-${student.id}-${Date.now()}`,
        type: 'Registration',
        title: `Registration confirmed: ${student.fullName}`,
        message: `${student.fullName} is enrolled in ${student.course} (${student.id}).`,
        date: new Date().toISOString(),
        read: false,
      }, ...current])
      setToast('Student registered successfully.')
    }
    setIsFormOpen(false)
    setEditingStudent(null)
  }

  function deleteStudent(student) {
    const confirmed = window.confirm(`Delete ${student.fullName}'s record? This action cannot be undone.`)
    if (!confirmed) return
    setStudents((current) => current.filter((item) => item.id !== student.id))
    setSelectedStudent(null)
    setToast('Student record deleted.')
  }

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} />
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Pages</span><span className="breadcrumb-divider">/</span><strong>{activePageLabels[activePage] || 'Dashboard'}</strong></div>
          <div className="topbar-right">
            <span className="today-label">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
            <span className="avatar-button" aria-label="Signed in as Jordan Davis">JD</span>
          </div>
        </header>

        {activePage === 'dashboard' ? (
          <Dashboard students={students} onAddStudent={openAddForm} onViewStudents={() => setActivePage('students')} onViewStudent={setSelectedStudent} />
        ) : activePage === 'students' ? (
          <StudentList students={students} onAddStudent={openAddForm} onEditStudent={openEditForm} onDeleteStudent={deleteStudent} onViewStudent={setSelectedStudent} />
        ) : activePage === 'attendance' ? (
          <AttendanceManager students={students} />
        ) : activePage === 'academics' ? (
          <PerformanceManager students={students} />
        ) : activePage === 'id-cards' ? (
          <IdCardManager students={students} />
        ) : activePage === 'fees' ? (
          <FeeManager students={students} />
        ) : activePage === 'notifications' ? (
          <NotificationCenter notifications={notifications} setNotifications={setNotifications} />
        ) : (
          <DocumentManager students={students} />
        )}
      </main>

      {isFormOpen && (
        <StudentForm
          students={students}
          student={editingStudent}
          onSave={saveStudent}
          onClose={() => { setIsFormOpen(false); setEditingStudent(null) }}
        />
      )}
      {selectedStudent && (
        <StudentDetails
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onEdit={() => openEditForm(selectedStudent)}
        />
      )}
      {toast && <div className="toast" role="status"><span className="toast-check">✓</span>{toast}</div>}
    </div>
  )
}

export default App
