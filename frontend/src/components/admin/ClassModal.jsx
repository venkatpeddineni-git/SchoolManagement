import { useState, useEffect } from 'react'
import { createClass, updateClass, getTeachers } from '../../lib/api'
import { Modal, Field, INPUT } from './StudentModal'

export default function ClassModal({ mode, cls, onSaved, onClose }) {
  const isEdit = mode === 'edit'
  const [form, setForm] = useState({
    name:       cls?.name       || '',
    grade:      cls?.grade      || '',
    genderType: cls?.genderType || 'co-ed',
    teacherId:  cls?.teacherId  || '',
  })
  const [teachers, setTeachers] = useState([])
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState(null)

  useEffect(() => {
    getTeachers()
      .then(setTeachers)
      .catch(() => {})
  }, [])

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
        grade:     form.grade     ? Number(form.grade)     : null,
        teacherId: form.teacherId ? Number(form.teacherId) : null,
      }
      const saved = isEdit
        ? await updateClass(cls.id, payload)
        : await createClass(payload)
      onSaved(saved)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={isEdit ? 'Edit Class' : 'Add Class'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}

        <Field label="Class Name">
          <input
            required
            value={form.name}
            onChange={(e) => set('name', e.target.value)}
            placeholder="e.g. Math Grade 7"
            className={INPUT}
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Grade Level">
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
          <Field label="Type">
            <select value={form.genderType} onChange={(e) => set('genderType', e.target.value)} className={INPUT}>
              <option value="co-ed">Mixed (Co-ed)</option>
              <option value="male">All-Boys</option>
              <option value="female">All-Girls</option>
            </select>
          </Field>
        </div>

        <Field label="Teacher (optional)">
          <select value={form.teacherId} onChange={(e) => set('teacherId', e.target.value)} className={INPUT}>
            <option value="">No teacher assigned</option>
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name ? `${t.name} (${t.email})` : t.email}
              </option>
            ))}
          </select>
        </Field>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="text-sm px-4 py-2 border rounded-md text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="text-sm px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Class'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
