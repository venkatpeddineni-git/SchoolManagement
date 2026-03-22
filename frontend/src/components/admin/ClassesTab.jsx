import { useState, useEffect } from 'react'
import { getClasses, getStudents, deleteClass, addStudentToClass, removeStudentFromClass } from '../../lib/api'
import ClassModal from './ClassModal'

const GENDER_LABELS = { male: '🔵 All-Boys', female: '🟡 All-Girls', 'co-ed': '🔀 Mixed' }

export default function ClassesTab() {
  const [classes, setClasses]   = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [modal, setModal]       = useState(null)
  const [addingTo, setAddingTo] = useState(null) // classId being expanded for add-student

  useEffect(() => { load() }, [])

  async function load() {
    try {
      setLoading(true)
      const [cls, stu] = await Promise.all([getClasses(), getStudents()])
      setClasses(cls)
      setStudents(stu)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this class?')) return
    try {
      await deleteClass(id)
      setClasses((c) => c.filter((x) => x.id !== id))
    } catch (e) {
      alert(e.message)
    }
  }

  async function handleAddStudent(classId, studentId) {
    try {
      const updated = await addStudentToClass(classId, Number(studentId))
      setClasses((c) => c.map((x) => (x.id === classId ? updated : x)))
      setAddingTo(null)
    } catch (e) {
      alert(e.message)
    }
  }

  async function handleRemoveStudent(classId, studentId) {
    try {
      const updated = await removeStudentFromClass(classId, studentId)
      setClasses((c) => c.map((x) => (x.id === classId ? updated : x)))
    } catch (e) {
      alert(e.message)
    }
  }

  function handleSaved(cls) {
    setClasses((prev) => {
      const exists = prev.find((c) => c.id === cls.id)
      return exists ? prev.map((c) => (c.id === cls.id ? cls : c)) : [cls, ...prev]
    })
    setModal(null)
  }

  // Students not yet in a given class, filtered by class gender restriction
  function availableStudents(cls) {
    const enrolled = new Set(cls.students?.map((s) => s.studentId))
    return students.filter((s) => {
      if (enrolled.has(s.id)) return false
      if (cls.genderType === 'male'   && s.gender?.toLowerCase() !== 'male')   return false
      if (cls.genderType === 'female' && s.gender?.toLowerCase() !== 'female') return false
      return true
    })
  }

  if (loading) return <Spinner />
  if (error)   return <ErrorMsg msg={error} onRetry={load} />

  return (
    <>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-base font-semibold text-gray-800">📚 Classes Management</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setModal({ mode: 'add' })}
            className="text-sm px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 font-medium"
          >
            + Add Class
          </button>
          <button className="text-sm px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 font-medium">
            ⚙️ Set Rotation Orders
          </button>
          <button className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium flex items-center gap-1">
            🔄 Rotate Classes
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {classes.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">No classes found.</p>
        )}
        {classes.map((cls) => (
          <div key={cls.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50/50">
            {/* Class header */}
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-gray-800">{cls.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Teacher: {cls.teacherEmail || <em className="text-gray-400">None</em>}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Grade Level: {cls.grade || '—'} | Type: {GENDER_LABELS[cls.genderType] || cls.genderType}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {cls.studentCount} student{cls.studentCount !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => setModal({ mode: 'edit', cls })}
                  className="text-xs px-2.5 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => setAddingTo(addingTo === cls.id ? null : cls.id)}
                  className="text-xs px-2.5 py-1 border border-gray-300 rounded text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                >
                  + Add Student
                </button>
                <button
                  onClick={() => handleDelete(cls.id)}
                  className="text-xs px-2.5 py-1 border border-red-300 rounded text-red-600 hover:bg-red-50 flex items-center gap-1"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>

            {/* Student chips */}
            {cls.students && cls.students.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 font-medium mb-1.5">Students in this class:</p>
                <div className="flex flex-wrap gap-1.5">
                  {cls.students.map((s) => (
                    <span
                      key={s.studentId}
                      className="inline-flex items-center gap-1 bg-gray-100 border border-gray-200 text-xs text-gray-700 px-2 py-0.5 rounded-full"
                    >
                      {s.email}
                      <button
                        onClick={() => handleRemoveStudent(cls.id, s.studentId)}
                        className="text-gray-400 hover:text-red-500 font-bold leading-none ml-0.5"
                        title="Remove from class"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Add student dropdown */}
            {addingTo === cls.id && (
              <AddStudentRow
                available={availableStudents(cls)}
                genderType={cls.genderType}
                onAdd={(studentId) => handleAddStudent(cls.id, studentId)}
                onCancel={() => setAddingTo(null)}
              />
            )}
          </div>
        ))}
      </div>

      {modal && (
        <ClassModal
          mode={modal.mode}
          cls={modal.cls}
          onSaved={handleSaved}
          onClose={() => setModal(null)}
        />
      )}
    </>
  )
}

const GENDER_NOTICE = {
  male:   { label: 'All-Boys class — only male students are eligible.',   color: 'bg-blue-50 text-blue-700 border-blue-200' },
  female: { label: 'All-Girls class — only female students are eligible.', color: 'bg-pink-50 text-pink-700 border-pink-200' },
}

function AddStudentRow({ available, genderType, onAdd, onCancel }) {
  const [selected, setSelected] = useState('')
  const notice = GENDER_NOTICE[genderType]

  return (
    <div className="mt-3 space-y-2">
      {notice && (
        <p className={`text-xs px-2.5 py-1.5 rounded border ${notice.color}`}>
          ⚠️ {notice.label}
        </p>
      )}
      <div className="flex items-center gap-2">
        <select
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="flex-1 text-xs border border-gray-300 rounded px-2 py-1.5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="">
            {available.length === 0 ? 'No eligible students available' : 'Select student…'}
          </option>
          {available.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name ? `${s.name} (${s.email})` : s.email}
            </option>
          ))}
        </select>
        <button
          disabled={!selected}
          onClick={() => onAdd(selected)}
          className="text-xs px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
        >
          Add
        </button>
        <button
          onClick={onCancel}
          className="text-xs px-3 py-1.5 border border-gray-300 rounded text-gray-600 hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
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
