const BASE = 'http://localhost:8081'

function authHeaders() {
  const token = localStorage.getItem('authToken')
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: authHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401) {
    localStorage.clear()
    window.location.replace('/login.html')
    return
  }
  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `Request failed: ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

// Students
export const getStudents = () => request('GET', '/api/admin/students')
export const createStudent = (data) => request('POST', '/api/admin/students', data)
export const updateStudent = (id, data) => request('PUT', `/api/admin/students/${id}`, data)
export const deleteStudent = (id) => request('DELETE', `/api/admin/students/${id}`)
export const getStudentAssessmentsAdmin = (id) => request('GET', `/api/admin/students/${id}/assessments`)

// Standards
export const getStandards = () => request('GET', '/api/admin/standards')

// Teachers
export const getTeachers = () => request('GET', '/api/admin/teachers')
export const createTeacher = (data) => request('POST', '/api/admin/teachers', data)
export const updateTeacher = (id, data) => request('PUT', `/api/admin/teachers/${id}`, data)
export const deleteTeacher = (id) => request('DELETE', `/api/admin/teachers/${id}`)

// Classes
export const getClasses = () => request('GET', '/api/admin/classes')
export const createClass = (data) => request('POST', '/api/admin/classes', data)
export const updateClass = (id, data) => request('PUT', `/api/admin/classes/${id}`, data)
export const deleteClass = (id) => request('DELETE', `/api/admin/classes/${id}`)
export const addStudentToClass = (classId, studentId) =>
  request('POST', `/api/admin/classes/${classId}/students`, { studentId })
export const removeStudentFromClass = (classId, studentId) =>
  request('DELETE', `/api/admin/classes/${classId}/students/${studentId}`)

// Teacher dashboard
export const getTeacherClasses = () => request('GET', '/api/teacher/classes')
export const getTeacherStudentAssessments = (classId, studentId) =>
  request('GET', `/api/teacher/classes/${classId}/students/${studentId}/assessments`)
export const updateTeacherScore = (classId, studentId, conceptId, data) =>
  request('PUT', `/api/teacher/classes/${classId}/students/${studentId}/assessments/${conceptId}`, data)

// Student dashboard (legacy — no class scope)
export const getStudentStatus      = () => request('GET', '/api/student/status')
export const getStudentAssessments = () => request('GET', '/api/student/assessments')
export const getStudentOverview    = () => request('GET', '/api/student/overview')
export const updateStudentScore    = (conceptId, data) =>
  request('PUT', `/api/student/assessments/${conceptId}`, data)

// Student dashboard — class-scoped (new)
export const getStudentClasses = () =>
  request('GET', '/api/student/classes')
export const getStudentAssessmentsByClass = (classId) =>
  request('GET', `/api/student/classes/${classId}/assessments`)
export const updateStudentScoreByClass = (classId, conceptId, data) =>
  request('PUT', `/api/student/classes/${classId}/assessments/${conceptId}`, data)
export const getStudentOverviewByClass = (classId) =>
  request('GET', `/api/student/classes/${classId}/overview`)
