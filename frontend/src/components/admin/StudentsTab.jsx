import { useState, useEffect } from 'react'
import { getStudents, deleteStudent } from '../../lib/api'
import StudentModal from './StudentModal'

const GENDER_ICON = { male: '🔵', female: '🟡' }

export default function StudentsTab() {
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [modal, setModal]       = useState(null) // null | { mode:'add' } | { mode:'edit', student }

  useEffect(() => { load() }, [])

  async function load() {
    try {
      setLoading(true)
      setStudents(await getStudents())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this student?')) return
    try {
      await deleteStudent(id)
      setStudents((s) => s.filter((x) => x.id !== id))
    } catch (e) {
      alert(e.message)
    }
  }

  function handleSaved(student) {
    setStudents((prev) => {
      const exists = prev.find((s) => s.id === student.id)
      return exists ? prev.map((s) => (s.id === student.id ? student : s)) : [student, ...prev]
    })
    setModal(null)
  }

  if (loading) return <Spinner />
  if (error)   return <ErrorMsg msg={error} onRetry={load} />

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800">🎓 Students Management</h2>
        <button
          onClick={() => setModal({ mode: 'add' })}
          className="text-sm px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 font-medium"
        >
          + Add Student
        </button>
      </div>

      <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
        {students.length === 0 && (
          <p className="p-6 text-center text-sm text-gray-400">No students found.</p>
        )}
        {students.map((s) => (
          <div key={s.id} className="flex items-start justify-between px-4 py-3 hover:bg-gray-50">
            <div>
              <p className="text-sm font-medium text-gray-800">
                {s.name ? `${s.name} ` : '— '}
                <span className="text-gray-500">({s.email})</span>
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                Grade: {s.grade || '—'} | Gender:{' '}
                {s.gender ? (
                  <span>{GENDER_ICON[s.gender.toLowerCase()] || ''} {capitalize(s.gender)}</span>
                ) : '—'}
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                {s.classNames && s.classNames.length > 0
                  ? `${s.classNames.length} classes: ${s.classNames.join(', ')}`
                  : '0 classes: None'}
              </p>
            </div>
            <div className="flex gap-2 ml-4 shrink-0">
              <button
                onClick={() => setModal({ mode: 'edit', student: s })}
                className="text-xs px-2.5 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 flex items-center gap-1"
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="text-xs px-2.5 py-1 border border-red-300 rounded text-red-600 hover:bg-red-50 flex items-center gap-1"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <StudentModal
          mode={modal.mode}
          student={modal.student}
          onSaved={handleSaved}
          onClose={() => setModal(null)}
        />
      )}
    </>
  )
}

function capitalize(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
}

function Spinner() {
  return <div className="py-10 text-center text-sm text-gray-400">Loading…</div>
}

function ErrorMsg({ msg, onRetry }) {
  return (
    <div className="py-10 text-center">
      <p className="text-sm text-red-500 mb-2">{msg}</p>
      <button onClick={onRetry} className="text-xs text-blue-600 underline">Retry</button>
    </div>
  )
}
