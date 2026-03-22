import { useState } from 'react'
import { createStudent, updateStudent } from '../../lib/api'

export default function StudentModal({ mode, student, onSaved, onClose }) {
  const isEdit = mode === 'edit'
  const [form, setForm] = useState({
    name:     student?.name     || '',
    email:    student?.email    || '',
    password: '',
    grade:    student?.grade    || '',
    gender:   student?.gender   || 'male',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError]   = useState(null)

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const payload = {
        ...form,
        grade: form.grade ? Number(form.grade) : null,
      }
      const saved = isEdit
        ? await updateStudent(student.id, payload)
        : await createStudent(payload)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={isEdit ? 'Edit Student' : 'Add Student'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}

        <Field label="Full Name">
          <input
            required
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="John Doe"
            className={INPUT}
          />
        </Field>

        <Field label="Email">
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="john.doe@micds.org"
            className={INPUT}
          />
        </Field>

        {!isEdit && (
          <Field label="Password">
            <input
              required
              type="password"
              value={form.password}
              onChange={(e) => set('password', e.target.value)}
              placeholder="Password"
              className={INPUT}
            />
          </Field>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Grade">
            <input
              type="number"
              min="1"
              max="12"
              value={form.grade}
              onChange={(e) => set('grade', e.target.value)}
              placeholder="e.g. 7"
              className={INPUT}
            />
          </Field>
          <Field label="Gender">
            <select value={form.gender} onChange={(e) => set('gender', e.target.value)} className={INPUT}>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="text-sm px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="text-sm px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Student'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ── shared primitives ────────────────────────────────────────────────

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4">
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  )
}

export const INPUT = 'w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white'
