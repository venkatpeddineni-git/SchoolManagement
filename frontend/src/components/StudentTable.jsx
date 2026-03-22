import { useState } from 'react'
import { getStudentAssessmentsAdmin } from '../lib/api'

const SCORE_COLORS = {
  4: 'bg-green-100 text-green-800',
  3: 'bg-lime-100 text-lime-700',
  2: 'bg-yellow-100 text-yellow-700',
  1: 'bg-red-100 text-red-600',
}

const SCORE_DOTS = {
  4: 'bg-green-500',
  3: 'bg-lime-400',
  2: 'bg-yellow-400',
  1: 'bg-red-400',
}

function ScoreBadge({ score }) {
  if (score == null) return <span className="text-gray-400 text-xs">—</span>
  const rounded = Math.round(score)
  const colors = SCORE_COLORS[rounded] || 'bg-gray-100 text-gray-600'
  const dot = SCORE_DOTS[rounded] || 'bg-gray-400'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${colors}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {score}
    </span>
  )
}

function AssessmentsPanel({ studentId }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [fetched, setFetched] = useState(false)

  if (!fetched && !loading) {
    setLoading(true)
    setFetched(true)
    getStudentAssessmentsAdmin(studentId)
      .then((res) => setData(res))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  if (loading) {
    return (
      <div className="py-6 text-center text-sm text-gray-400">Loading scores…</div>
    )
  }

  if (error) {
    return (
      <div className="py-6 text-center text-sm text-red-400">{error}</div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="py-6 text-center text-sm text-gray-400">No assessment data available.</div>
    )
  }

  return (
    <div className="space-y-4">
      {data.map((standard) => (
        <div key={standard.standardId}>
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
            Standard {standard.standardId}: {standard.standardName}
          </p>
          <div className="rounded-md border border-gray-200 overflow-hidden">
            <table className="min-w-full text-xs">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wide w-24">Unit</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                  <th className="px-3 py-2 text-center font-semibold text-gray-500 uppercase tracking-wide w-28">Student Score</th>
                  <th className="px-3 py-2 text-center font-semibold text-gray-500 uppercase tracking-wide w-28">Teacher Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {standard.items.map((item) => (
                  <tr key={item.conceptId} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-gray-500 font-medium">{item.unit || '—'}</td>
                    <td className="px-3 py-2 text-gray-700">{item.description}</td>
                    <td className="px-3 py-2 text-center">
                      <ScoreBadge score={item.studentScore} />
                    </td>
                    <td className="px-3 py-2 text-center">
                      <ScoreBadge score={item.teacherScore} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  )
}

function StudentRow({ student, colSpan }) {
  const [expanded, setExpanded] = useState(false)

  const classList = student.classNames?.join(', ') || '—'

  return (
    <>
      <tr
        className="hover:bg-gray-50 cursor-pointer transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <td className="px-4 py-3 w-8">
          <span className={`text-gray-400 text-xs transition-transform inline-block ${expanded ? 'rotate-90' : ''}`}>
            ▶
          </span>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm font-medium text-gray-800">{student.name}</p>
          <p className="text-xs text-gray-400">{student.email}</p>
        </td>
        <td className="px-4 py-3 text-sm text-gray-600">{classList}</td>
        <td className="px-4 py-3 text-sm text-gray-600">{student.gender || '—'}</td>
        <td className="px-4 py-3 text-sm font-semibold text-gray-700">
          {student.grade != null ? `Grade ${student.grade}` : '—'}
        </td>
      </tr>

      {expanded && (
        <tr className="bg-gray-50 border-t border-gray-100">
          <td colSpan={colSpan} className="px-6 py-5">
            <AssessmentsPanel studentId={student.id} />
          </td>
        </tr>
      )}
    </>
  )
}

export default function StudentTable({ students }) {
  const COL_SPAN = 5

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-2.5 w-8" />
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Student
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Class
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Gender
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Grade
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {students.length === 0 ? (
              <tr>
                <td colSpan={COL_SPAN} className="px-4 py-10 text-center text-sm text-gray-400">
                  No students match the current filters.
                </td>
              </tr>
            ) : (
              students.map((s) => <StudentRow key={s.id} student={s} colSpan={COL_SPAN} />)
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
