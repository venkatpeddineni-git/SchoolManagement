import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ScoresAndGrades from '../components/student/ScoresAndGrades'
import StandardAssessment from '../components/student/StandardAssessment'
import {
  getStudentStatus,
  getStudentClasses,
  getStudentAssessmentsByClass,
  getStudentOverviewByClass,
  updateStudentScoreByClass,
} from '../lib/api'

const APPROACH_TAB = 'Approach to Learning'

// ── tiny helpers ──────────────────────────────────────────────────────────────

const GENDER_LABEL = { 'co-ed': '🔀 Mixed', male: '🔵 All-Boys', female: '🟡 All-Girls' }

function ClassPill({ cls }) {
  const gender = GENDER_LABEL[cls.genderType] || cls.genderType || ''
  return (
    <span className="text-xs text-gray-400">
      Grade {cls.grade}{gender ? ` · ${gender}` : ''}
      {cls.teacherName ? ` · ${cls.teacherName}` : ''}
    </span>
  )
}

// ── main component ────────────────────────────────────────────────────────────

export default function StudentDashboard() {
  const [classes,       setClasses]       = useState([])
  const [activeClassId, setActiveClassId] = useState(null)
  // per-class cache: { [classId]: { standards: [], overview: null } }
  const [classData,     setClassData]     = useState({})
  const [honorAccepted, setHonorAccepted] = useState(false)
  const [activeTab,     setActiveTab]     = useState('Scores and Grades')
  const [loading,       setLoading]       = useState(true)
  const [classLoading,  setClassLoading]  = useState(false)
  const [error,         setError]         = useState(null)
  const [hasClass,      setHasClass]      = useState(true)
  const [userRole,      setUserRole]      = useState('STUDENT')

  // Initial load: status + enrolled classes
  useEffect(() => { initLoad() }, [])

  async function initLoad() {
    try {
      setLoading(true)
      const status = await getStudentStatus()
      setHasClass(status.hasClass)
      setUserRole(status.role)

      if (status.role === 'TEACHER') {
        window.location.replace('/teacher')
        return
      }
      if (!status.hasClass) return

      const enrolled = await getStudentClasses()
      setClasses(enrolled)
      if (enrolled.length > 0) {
        setActiveClassId(enrolled[0].classId)
        await loadClassData(enrolled[0].classId)
      }
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  // Load assessments + overview for a class (with cache)
  async function loadClassData(classId) {
    if (classData[classId]) return   // already cached
    try {
      setClassLoading(true)
      const [assessments, overview] = await Promise.all([
        getStudentAssessmentsByClass(classId),
        getStudentOverviewByClass(classId),
      ])
      setClassData((prev) => ({ ...prev, [classId]: { standards: assessments, overview } }))
    } catch (e) {
      setError(e.message)
    } finally {
      setClassLoading(false)
    }
  }

  async function handleClassChange(classId) {
    setActiveClassId(classId)
    setActiveTab('Scores and Grades')
    setHonorAccepted(false)
    await loadClassData(classId)
  }

  function handleItemUpdated(classId, standardId, updatedItem) {
    setClassData((prev) => {
      const cd = prev[classId]
      if (!cd) return prev
      return {
        ...prev,
        [classId]: {
          ...cd,
          standards: cd.standards.map((std) =>
            std.standardId === standardId
              ? { ...std, items: std.items.map((it) =>
                    it.conceptId === updatedItem.conceptId ? updatedItem : it) }
              : std
          ),
        },
      }
    })
    // Refresh overview for this class after a score change
    getStudentOverviewByClass(classId)
      .then((ov) =>
        setClassData((prev) => ({
          ...prev,
          [classId]: { ...prev[classId], overview: ov },
        }))
      )
      .catch(() => {})
  }

  // ── no-class guard ──────────────────────────────────────────────────────────
  if (!loading && !error && !hasClass) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center min-h-[calc(100vh-48px)]">
          <div className="bg-white border border-amber-200 rounded-2xl shadow-sm p-10 max-w-md w-full mx-4 text-center">
            <div className="text-5xl mb-4">🔒</div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">No Class Assigned</h2>
            <p className="text-sm text-gray-500 mb-1">
              {userRole === 'TEACHER'
                ? 'You are not assigned to teach any class yet.'
                : 'You have not been enrolled in any class yet.'}
            </p>
            <p className="text-sm text-gray-400">
              Please contact your administrator to be assigned to a class.
            </p>
            <div className="mt-6 pt-6 border-t border-gray-100">
              <button
                onClick={() => { localStorage.clear(); window.location.replace('/login.html') }}
                className="text-sm font-medium text-red-600 hover:text-red-700 border border-red-200 hover:border-red-300 rounded-md px-4 py-2 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Active class data
  const activeCD        = classData[activeClassId] || { standards: [], overview: null }
  const activeStandards = activeCD.standards
  const activeOverview  = activeCD.overview
  const activeClass     = classes.find((c) => c.classId === activeClassId)

  const standardTabs    = activeStandards.map((s) => s.standardName)
  const tabs            = ['Scores and Grades', ...standardTabs, APPROACH_TAB]
  const activeStandard  = activeStandards.find((s) => s.standardName === activeTab)

  // Props adapter so StandardAssessment's existing save fn uses the class-scoped API
  function makeClassAwareSaveHandler(classId) {
    return (conceptId, data) => updateStudentScoreByClass(classId, conceptId, data)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* ── Class selector (only shown when enrolled in ≥2 classes) ── */}
      {classes.length > 1 && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-1">
              Class:
            </span>
            {classes.map((cls) => (
              <button
                key={cls.classId}
                onClick={() => handleClassChange(cls.classId)}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                  activeClassId === cls.classId
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400 hover:text-gray-800'
                }`}
              >
                {cls.className}
                <span className={`text-xs ${activeClassId === cls.classId ? 'text-gray-300' : 'text-gray-400'}`}>
                  Gr {cls.grade}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active class info banner */}
      {activeClass && (
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-4">
            <h1 className="text-sm font-bold text-gray-900">{activeClass.className}</h1>
            <ClassPill cls={activeClass} />
          </div>
        </div>
      )}

      {/* ── Standard tab bar ── */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center gap-0 overflow-x-auto scrollbar-hide">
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

      {/* ── Content ── */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {loading && (
          <div className="py-20 text-center text-sm text-gray-400">Loading…</div>
        )}
        {error && (
          <div className="py-10 text-center">
            <p className="text-sm text-red-500 mb-2">{error}</p>
            <button onClick={initLoad} className="text-xs text-blue-600 underline">Retry</button>
          </div>
        )}
        {!loading && !error && (
          <>
            {classLoading && (
              <div className="py-10 text-center text-sm text-gray-400">Loading class data…</div>
            )}

            {!classLoading && (
              <>
                {activeTab === 'Scores and Grades' && (
                  <ScoresAndGrades
                    honorAccepted={honorAccepted}
                    onToggleHonor={() => setHonorAccepted((v) => !v)}
                    overview={activeOverview}
                  />
                )}

                {activeStandard && (
                  <ClassAwareStandardAssessment
                    standard={activeStandard}
                    classId={activeClassId}
                    honorAccepted={honorAccepted}
                    onHonorAccept={() => setHonorAccepted(true)}
                    onItemUpdated={(stdId, item) =>
                      handleItemUpdated(activeClassId, stdId, item)
                    }
                    saveScore={makeClassAwareSaveHandler(activeClassId)}
                  />
                )}

                {activeTab === APPROACH_TAB && (
                  <div className="py-10 text-center text-sm text-gray-400">
                    Approach to Learning content coming soon.
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
    </div>
  )
}

// ── Thin wrapper that injects the class-scoped save function into StandardAssessment ──
// StandardAssessment internally calls a `saveScore` prop instead of directly importing
// updateStudentScore, so we pass the class-aware version here.
function ClassAwareStandardAssessment({ standard, classId, honorAccepted,
                                        onHonorAccept, onItemUpdated, saveScore }) {
  return (
    <StandardAssessment
      standard={standard}
      honorAccepted={honorAccepted}
      onHonorAccept={onHonorAccept}
      onItemUpdated={onItemUpdated}
      saveScore={saveScore}
    />
  )
}
