import { useState, useEffect } from 'react'
import { getTeachers, deleteTeacher } from '../../lib/api'
import TeacherModal from './TeacherModal'

export default function TeachersTab() {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [modal, setModal]       = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    try {
      setLoading(true)
      setTeachers(await getTeachers())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this teacher? Their classes will have no teacher assigned.')) return
    try {
      await deleteTeacher(id)
      setTeachers((t) => t.filter((x) => x.id !== id))
    } catch (e) {
      alert(e.message)
    }
  }

  function handleSaved(teacher) {
    setTeachers((prev) => {
      const exists = prev.find((t) => t.id === teacher.id)
      return exists ? prev.map((t) => (t.id === teacher.id ? teacher : t)) : [teacher, ...prev]
    })
    setModal(null)
  }

  if (loading) return <Spinner />
  if (error)   return <ErrorMsg msg={error} onRetry={load} />

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-gray-800">🏫 Teachers Management</h2>
        <button
          onClick={() => setModal({ mode: 'add' })}
          className="text-sm px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 font-medium"
        >
          + Add Teacher
        </button>
      </div>

      <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg overflow-hidden">
        {teachers.length === 0 && (
          <p className="p-6 text-center text-sm text-gray-400">No teachers found.</p>
        )}
        {teachers.map((t) => (
          <div key={t.id} className="flex items-start justify-between px-4 py-3 hover:bg-gray-50">
            <div>
              <p className="text-sm font-medium text-gray-800">{t.email}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                {t.classNames && t.classNames.length > 0
                  ? `${t.classNames.length} classes: ${t.classNames.join(', ')}`
                  : '0 classes: None'}
              </p>
            </div>
            <div className="flex gap-2 ml-4 shrink-0">
              <button
                onClick={() => setModal({ mode: 'edit', teacher: t })}
                className="text-xs px-2.5 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 flex items-center gap-1"
              >
                ✏️ Edit
              </button>
              <button
                onClick={() => handleDelete(t.id)}
                className="text-xs px-2.5 py-1 border border-red-300 rounded text-red-600 hover:bg-red-50 flex items-center gap-1"
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <TeacherModal
          mode={modal.mode}
          teacher={modal.teacher}
          onSaved={handleSaved}
          onClose={() => setModal(null)}
        />
      )}
    </>
  )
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
