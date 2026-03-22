import { useState } from 'react'
import { createTeacher, updateTeacher } from '../../lib/api'
import { Modal, Field, INPUT } from './StudentModal'

export default function TeacherModal({ mode, teacher, onSaved, onClose }) {
  const isEdit = mode === 'edit'
  const [form, setForm] = useState({
    name:     teacher?.name  || '',
    email:    teacher?.email || '',
    password: '',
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
      const saved = isEdit
        ? await updateTeacher(teacher.id, form)
        : await createTeacher(form)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={isEdit ? 'Edit Teacher' : 'Add Teacher'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}

        <Field label="Full Name">
          <input
            required
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="Jane Smith"
            className={INPUT}
          />
        </Field>

        <Field label="Email">
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="jane.smith@micds.org"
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

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="text-sm px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="text-sm px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Teacher'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
