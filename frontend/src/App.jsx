import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AllStudents from './pages/AllStudents'
import AdminPanel from './pages/AdminPanel'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('authToken')
  if (!token) {
    window.location.replace('/login.html')
    return null
  }
  return children
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('authToken')
  const role  = localStorage.getItem('userRole')
  if (!token || role !== 'ADMIN') {
    window.location.replace('/login.html')
    return null
  }
  return children
}

function TeacherRoute({ children }) {
  const token = localStorage.getItem('authToken')
  const role  = localStorage.getItem('userRole')
  if (!token) {
    window.location.replace('/login.html')
    return null
  }
  if (role !== 'TEACHER') {
    // Students end up at /student, others at /
    window.location.replace(role === 'STUDENT' ? '/student' : '/')
    return null
  }
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"        element={<PrivateRoute><AllStudents /></PrivateRoute>} />
        <Route path="/admin"   element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="/student" element={<PrivateRoute><StudentDashboard /></PrivateRoute>} />
        <Route path="/teacher" element={<TeacherRoute><TeacherDashboard /></TeacherRoute>} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
