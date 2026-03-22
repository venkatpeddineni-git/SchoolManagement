import { useState, useCallback } from 'react'
import { updateTeacherScore } from '../../lib/api'

const SCORES = ['—', 1, 2, 3, 4]

function debounce(fn, delay) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export default function TeacherStudentAssessment({ standard, classId, studentId, onItemUpdated }) {
  const [saving, setSaving] = useState({})

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const save = useCallback(
    debounce(async (conceptId, score, feedback) => {
      setSaving((s) => ({ ...s, [conceptId]: true }))
      try {
        const updated = await updateTeacherScore(classId, studentId, conceptId, {
          teacherScore: score === '—' || score === null ? null : Number(score),
          teacherFeedback: feedback ?? null,
        })
        onItemUpdated(standard.standardId, updated)
      } catch (e) {
        alert('Failed to save: ' + e.message)
      } finally {
        setSaving((s) => ({ ...s, [conceptId]: false }))
      }
    }, 600),
    [standard.standardId, classId, studentId]
  )

  function handleScoreChange(item, newScore) {
    onItemUpdated(standard.standardId, {
      ...item,
      teacherScore: newScore === '—' ? null : Number(newScore),
    })
    save(item.conceptId, newScore, item.teacherFeedback)
  }

  function handleFeedbackChange(item, feedback) {
    onItemUpdated(standard.standardId, { ...item, teacherFeedback: feedback })
    save(item.conceptId, item.teacherScore, feedback)
  }

  return (
    <div>
      <h2 className="text-base font-bold text-gray-900 mb-0.5">{standard.standardName}</h2>
      <p className="text-xs text-gray-500 mb-5">
        Teacher mode: enter your assessment score and feedback for this student.
      </p>

      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide py-2 pr-4 w-36">
                Unit
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide py-2 pr-4">
                Concept
              </th>
              <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide py-2 pr-4 w-36">
                Student Score
              </th>
              <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide py-2 pr-4 w-44">
                Teacher Score (Overrides)
              </th>
              <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide py-2 w-60">
                Proof / Notes
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {standard.items.map((item) => (
              <tr key={item.conceptId} className="align-top">
                {/* Unit */}
                <td className="py-4 pr-4 text-sm text-gray-700 font-medium">{item.unit}</td>

                {/* Concept */}
                <td className="py-4 pr-4 text-sm text-gray-600">{item.description}</td>

                {/* Student Score — read-only */}
                <td className="py-4 pr-4 text-center">
                  <p className="text-sm font-semibold text-gray-800">
                    {item.studentScore != null ? item.studentScore : '—'}
                  </p>
                </td>

                {/* Teacher Score — editable */}
                <td className="py-4 pr-4 text-center">
                  <p className="text-sm font-semibold text-gray-800 mb-1">
                    {item.teacherScore != null ? item.teacherScore : '—'}
                  </p>
                  <select
                    value={item.teacherScore != null ? item.teacherScore : '—'}
                    onChange={(e) => handleScoreChange(item, e.target.value)}
                    disabled={saving[item.conceptId]}
                    className="text-xs border border-gray-300 rounded px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {SCORES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  {saving[item.conceptId] && (
                    <p className="text-xs text-blue-500 mt-1">Saving…</p>
                  )}
                </td>

                {/* Proof / Notes */}
                <td className="py-4">
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Student proof:</p>
                      <textarea
                        value={item.studentNotes || ''}
                        readOnly
                        placeholder="Student proof / explanation…"
                        rows={3}
                        className="w-full text-xs border border-gray-200 rounded p-2 resize-none bg-gray-50 text-gray-500 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Teacher note:</p>
                      <textarea
                        value={item.teacherFeedback || ''}
                        onChange={(e) => handleFeedbackChange(item, e.target.value)}
                        disabled={saving[item.conceptId]}
                        placeholder="Teacher feedback / note…"
                        rows={3}
                        className="w-full text-xs border border-gray-300 rounded p-2 resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-400"
                      />
                    </div>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
