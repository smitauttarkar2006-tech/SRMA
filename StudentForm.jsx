import { useState } from 'react'
import Icon from './Icon.jsx'
import { COURSE_OPTIONS, DEPARTMENT_BY_COURSE, QUALIFICATION_OPTIONS } from '../constants.js'

const emptyValues = {
  fullName: '',
  email: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  qualification: '',
  course: '',
  address: '',
  registrationDate: new Date().toISOString().slice(0, 10),
}

function createStudentId(students) {
  const year = new Date().getFullYear()
  const prefix = `STU-${year}-`
  const highestId = students.reduce((highest, student) => {
    if (!student.id.startsWith(prefix)) return highest
    const number = Number(student.id.slice(prefix.length))
    return Number.isNaN(number) ? highest : Math.max(highest, number)
  }, 0)
  return `${prefix}${String(highestId + 1).padStart(3, '0')}`
}

function StudentForm({ students, student, onSave, onClose }) {
  const [values, setValues] = useState(student ? { ...student } : emptyValues)
  const [errors, setErrors] = useState({})
  const currentId = student?.id || createStudentId(students)

  function updateValue(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
  }

  function validate() {
    const nextErrors = {}
    if (!values.fullName.trim()) nextErrors.fullName = 'Enter the student’s full name.'
    if (!values.email.trim()) nextErrors.email = 'Enter an email address.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) nextErrors.email = 'Enter a valid email address.'
    else if (students.some((item) => item.email.toLowerCase() === values.email.trim().toLowerCase() && item.id !== student?.id)) nextErrors.email = 'This email is already registered.'
    if (!values.phone.trim()) nextErrors.phone = 'Enter a phone number.'
    else if (!/^\d{10}$/.test(values.phone.trim())) nextErrors.phone = 'Phone number must contain exactly 10 digits.'
    if (!values.gender) nextErrors.gender = 'Select a gender.'
    if (!values.dateOfBirth) nextErrors.dateOfBirth = 'Select a date of birth.'
    if (!values.qualification) nextErrors.qualification = 'Select a qualification.'
    if (!values.course) nextErrors.course = 'Select a course.'
    if (!values.address.trim()) nextErrors.address = 'Enter a home address.'
    if (!values.registrationDate) nextErrors.registrationDate = 'Select a registration date.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  function submitForm(event) {
    event.preventDefault()
    if (!validate()) return
    onSave({
      ...values,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      address: values.address.trim(),
      id: currentId,
      usn: student?.usn || currentId.replace(/^STU-/, 'USN-'),
      department: DEPARTMENT_BY_COURSE[values.course] || 'General Studies',
    })
  }

  function clearForm() {
    setValues(student ? { ...student } : { ...emptyValues, registrationDate: new Date().toISOString().slice(0, 10) })
    setErrors({})
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="modal form-modal" role="dialog" aria-modal="true" aria-labelledby="student-form-title">
        <div className="modal-heading"><div><span className="modal-icon"><Icon name="users" size={20} /></span><div><h2 id="student-form-title">{student ? 'Edit student' : 'Register a student'}</h2><p>{student ? 'Update the student’s information below.' : 'Enter the details to add a student to your campus.'}</p></div></div><button type="button" className="icon-button modal-close" aria-label="Close form" onClick={onClose}><Icon name="close" size={20} /></button></div>
        <form onSubmit={submitForm} noValidate>
          <div className="form-body">
            <div className="student-id-field"><span>STUDENT ID</span><strong>{currentId}</strong><span className="id-note">Automatically assigned</span></div>
            <div className="form-grid">
              <FormField label="Full name" name="fullName" value={values.fullName} onChange={updateValue} error={errors.fullName} placeholder="e.g. Alex Morgan" autoComplete="name" />
              <FormField label="Email address" name="email" type="email" value={values.email} onChange={updateValue} error={errors.email} placeholder="student@example.com" autoComplete="email" />
              <FormField label="Phone number" name="phone" type="tel" value={values.phone} onChange={updateValue} error={errors.phone} placeholder="10-digit phone number" autoComplete="tel" maxLength={10} />
              <FormField label="Gender" name="gender" value={values.gender} onChange={updateValue} error={errors.gender} options={['Female', 'Male', 'Other']} placeholder="Select gender" />
              <FormField label="Date of birth" name="dateOfBirth" type="date" value={values.dateOfBirth} onChange={updateValue} error={errors.dateOfBirth} />
              <FormField label="Qualification" name="qualification" value={values.qualification} onChange={updateValue} error={errors.qualification} options={QUALIFICATION_OPTIONS} placeholder="Select qualification" />
              <FormField label="Course" name="course" value={values.course} onChange={updateValue} error={errors.course} options={COURSE_OPTIONS} placeholder="Select a course" />
              <FormField label="Registration date" name="registrationDate" type="date" value={values.registrationDate} onChange={updateValue} error={errors.registrationDate} />
              <div className="form-field full-width"><label htmlFor="address">Home address</label><textarea id="address" name="address" value={values.address} onChange={updateValue} placeholder="Street address, city, state" rows="2" aria-invalid={Boolean(errors.address)} />{errors.address && <span className="field-error">{errors.address}</span>}</div>
            </div>
          </div>
          <div className="form-footer"><button type="button" className="button button-secondary" onClick={clearForm}>Clear</button><div><button type="button" className="button button-plain" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary">{student ? 'Save changes' : 'Register student'}</button></div></div>
        </form>
      </section>
    </div>
  )
}

function FormField({ label, name, value, onChange, error, type = 'text', options, placeholder, ...inputProps }) {
  const id = `student-${name}`
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}<span className="required-mark"> *</span></label>
      {options ? <select id={id} name={name} value={value} onChange={onChange} aria-invalid={Boolean(error)}><option value="">{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select> : <input id={id} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} aria-invalid={Boolean(error)} {...inputProps} />}
      {error && <span className="field-error">{error}</span>}
    </div>
  )
}

export default StudentForm
