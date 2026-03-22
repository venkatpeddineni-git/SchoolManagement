import { useState, useEffect } from 'react'
import TeacherStudentAssessment from './TeacherStudentAssessment'
import { getTeacherStudentAssessments } from '../../lib/api'

const SCORES_TAB    = 'Scores and Grades'
const APPROACH_TAB  = 'Approach to Learning'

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
const GENDER_LABEL = { male: '🔵 Male', female: '🟡 Female' }

function ScoreBadge({ score }) {
  if (score == null) return <span className="text-gray-300 text-sm">—</span>
  const r     = Math.round(score)
  const color = SCORE_COLORS[r] || 'bg-gray-100 text-gray-600'
  const dot   = SCORE_DOTS[r]   || 'bg-gray-400'
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {score}
    </span>
  )
}

function computeGrades(standards) {
  return standards.map((std) => {
    const scored = std.items.filter(
      (it) => it.teacherScore != null || it.studentScore != null
    )
    if (scored.length === 0)
      return { standardId: std.standardId, standardName: std.standardName, grade: null }
    const avg =
      scored.reduce((sum, it) => sum + (it.teacherScore ?? it.studentScore), 0) /
      scored.length
    return {
      standardId:   std.standardId,
      standardName: std.standardName,
      grade:        Math.round(avg * 100) / 100,
    }
  })
}

export default function StudentAssessmentPanel({ student, onClose }) {
  const [standards,  setStandards]  = useState([])
  const [loading,    setLoading]    = useState(true)
  const [error,      setError]      = useState(null)
  const [activeTab,  setActiveTab]  = useState(SCORES_TAB)

  useEffect(() => {
    setActiveTab(SCORES_TAB)
    load()
  }, [student.studentId, student.classId])

  async function load() {
    try {
      setLoading(true)
      setError(null)
      const data = await getTeacherStudentAssessments(student.classId, student.studentId)
      setStandards(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  function handleItemUpdated(standardId, updatedItem) {
    setStandards((prev) =>
      prev.map((std) =>
        std.standardId === standardId
          ? {
              ...std,
              items: std.items.map((it) =>
                it.conceptId === updatedItem.conceptId ? updatedItem : it
              ),
            }
          : std
      )
    )
  }

  const tabs           = [SCORES_TAB, ...standards.map((s) => s.standardName), APPROACH_TAB]
  const activeStandard = standards.find((s) => s.standardName === activeTab)
  const stdGrades      = computeGrades(standards)
  const nonNull        = stdGrades.filter((g) => g.grade != null)
  const overallGrade   =
    nonNull.length > 0
      ? Math.round(
          (nonNull.reduce((s, g) => s + g.grade, 0) / nonNull.length) * 100
        ) / 100
      : null

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 flex-shrink-0 shadow-sm">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to class
        </button>

        <div className="w-px h-6 bg-gray-200" />

        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold text-gray-900 truncate">{student.name}</h1>
          <p className="text-xs text-gray-400">{student.email}</p>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0 text-xs text-gray-500">
          <span>{GENDER_LABEL[student.gender?.toLowerCase()] || student.gender || ''}</span>
          {overallGrade != null && (
            <div className="flex items-center gap-1.5">
              <ScoreBadge score={overallGrade} />
              <span className="text-gray-400">overall</span>
            </div>
          )}
        </div>
      </div>

      {/* Tab bar — same style as StudentDashboard */}
      <div className="bg-white border-b border-gray-200 flex-shrink-0">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap px-4 py-3 text-sm border-b-2 transition-colors flex-shrink-0 ${
                  activeTab === tab
                    ? 'border-gray-900 text-white font-semibold bg-gray-900 rounded-t-md border-b-0'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <main className="max-w-6xl mx-auto px-4 py-6">

          {loading && (
            <div className="py-20 text-center text-sm text-gray-400">Loading…</div>
          )}

          {error && (
            <div className="py-10 text-center">
              <p className="text-sm text-red-500 mb-2">{error}</p>
              <button onClick={load} className="text-xs text-blue-600 underline">
                Retry
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* ── Scores & Grades overview ── */}
              {activeTab === SCORES_TAB && (
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                  <h2 className="text-base font-bold text-gray-900 mb-5">
                    Scores &amp; Grades Overview
                  </h2>

                  {overallGrade != null ? (
                    <div className="mb-6 flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-gray-900">{overallGrade}</span>
                      <span className="text-sm text-gray-400">/ 4.0 overall</span>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 mb-6">No scores entered yet.</p>
                  )}

                  <div className="divide-y divide-gray-100">
                    {stdGrades.map((g) => (
                      <div key={g.standardId} className="flex items-center justify-between py-3">
                        <span className="text-sm text-gray-700">{g.standardName}</span>
                        <ScoreBadge score={g.grade} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Per-standard assessment table ── */}
              {activeStandard && (
                <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
                  <TeacherStudentAssessment
                    standard={activeStandard}
                    classId={student.classId}
                    studentId={student.studentId}
                    onItemUpdated={handleItemUpdated}
                  />
                </div>
              )}

              {/* ── Approach to Learning placeholder ── */}
              {activeTab === APPROACH_TAB && (
                <div className="py-10 text-center text-sm text-gray-400">
                  Approach to Learning content coming soon.
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
