import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import StudentAssessmentPanel from '../components/teacher/StudentAssessmentPanel'
import { getTeacherClasses } from '../lib/api'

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
  if (score == null) return <span className="text-gray-300 text-xs">—</span>
  const r     = Math.round(score)
  const color = SCORE_COLORS[r] || 'bg-gray-100 text-gray-600'
  const dot   = SCORE_DOTS[r]   || 'bg-gray-400'
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {score}
    </span>
  )
}

function ClassTable({ cls, onSelectStudent }) {
  const standards = cls.students[0]?.standardGrades ?? []

  if (cls.students.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-400">
        No students enrolled in this class yet.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Student
            </th>
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Gender
            </th>
            {standards.map((sg) => (
              <th
                key={sg.standardId}
                className="px-4 py-2.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
              >
                {sg.standardName}
              </th>
            ))}
            <th className="px-4 py-2.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Overall
            </th>
            <th className="px-4 py-2.5 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Action
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {cls.students.map((stu) => (
            <tr
              key={stu.studentId}
              onClick={() => onSelectStudent(stu)}
              className="hover:bg-blue-50 cursor-pointer transition-colors group"
            >
              <td className="px-4 py-3">
                <p className="font-medium text-gray-800 group-hover:text-blue-700">
                  {stu.name || '—'}
                </p>
                <p className="text-xs text-gray-400">{stu.email}</p>
              </td>
              <td className="px-4 py-3 text-xs text-gray-500">
                {GENDER_LABEL[stu.gender?.toLowerCase()] || stu.gender || '—'}
              </td>
              {stu.standardGrades.map((sg) => (
                <td key={sg.standardId} className="px-4 py-3 text-center">
                  <ScoreBadge score={sg.avgScore} />
                </td>
              ))}
              <td className="px-4 py-3 text-center">
                <ScoreBadge score={stu.overallGrade} />
              </td>
              <td className="px-4 py-3 text-center">
                <span className="inline-flex items-center gap-1 text-xs text-blue-600 group-hover:text-blue-700 font-medium">
                  Grade
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function TeacherDashboard() {
  const [classes,       setClasses]       = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState(null)
  const [activeTab,     setActiveTab]     = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    try {
      setLoading(true)
      const data = await getTeacherClasses()
      setClasses(data)
      if (data.length > 0) setActiveTab(data[0].classId)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const activeClass = classes.find((c) => c.classId === activeTab)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-gray-900">My Classes</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Click any student row to view and enter assessment scores &amp; feedback.
          </p>
        </div>

        {loading && (
          <div className="bg-white border border-gray-200 rounded-lg py-16 text-center text-sm text-gray-400">
            Loading…
          </div>
        )}

        {error && (
          <div className="bg-white border border-red-200 rounded-lg py-16 text-center text-sm text-red-500">
            {error}
          </div>
        )}

        {!loading && !error && classes.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-lg py-16 text-center text-sm text-gray-400">
            You have no classes assigned yet.
          </div>
        )}

        {!loading && !error && classes.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            {/* Class tab bar */}
            <div className="flex border-b border-gray-200 overflow-x-auto">
              {classes.map((cls) => (
                <button
                  key={cls.classId}
                  onClick={() => setActiveTab(cls.classId)}
                  className={`flex-shrink-0 px-5 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === cls.classId
                      ? 'border-blue-500 text-blue-600 bg-blue-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span>{cls.className}</span>
                  <span className="ml-2 text-xs text-gray-400">Grade {cls.grade}</span>
                  <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-100 text-gray-500 text-xs font-semibold">
                    {cls.students.length}
                  </span>
                </button>
              ))}
            </div>

            {/* Class detail */}
            {activeClass && (
              <div>
                {/* Class meta row */}
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center gap-6 text-xs text-gray-500">
                  <span>
                    <span className="font-medium text-gray-700">Grade level:</span>{' '}
                    {activeClass.grade || '—'}
                  </span>
                  <span>
                    <span className="font-medium text-gray-700">Type:</span>{' '}
                    {activeClass.genderType === 'male'
                      ? '🔵 All-Boys'
                      : activeClass.genderType === 'female'
                      ? '🟡 All-Girls'
                      : '🔀 Mixed'}
                  </span>
                  <span>
                    <span className="font-medium text-gray-700">Students:</span>{' '}
                    {activeClass.students.length}
                  </span>
                </div>

                <ClassTable
                  cls={activeClass}
                  onSelectStudent={(stu) =>
                    setSelectedStudent({ ...stu, classId: activeClass.classId })
                  }
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Full-screen assessment panel, shown when a student is selected */}
      {selectedStudent && (
        <StudentAssessmentPanel
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  )
}
