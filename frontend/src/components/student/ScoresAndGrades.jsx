import DonutChart from '../DonutChart'

const SCORE_COLORS = { 4: '#16a34a', 3: '#86efac', 2: '#facc15', 1: '#f87171' }

export default function ScoresAndGrades({ honorAccepted, onToggleHonor, overview }) {
  if (!overview) {
    return <div className="py-10 text-center text-sm text-gray-400">Loading overview…</div>
  }

  const { currentGrade, standardGrades, classDistribution } = overview

  // Build scoreCounts for donut chart
  const scoreCounts = { 1: 0, 2: 0, 3: 0, 4: 0 }
  classDistribution.forEach(({ score, count }) => { scoreCounts[score] = count })
  const totalScores = Object.values(scoreCounts).reduce((a, b) => a + b, 0)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: Honor Code + Overview */}
      <div className="space-y-5">
        {/* Honor Code */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Honor Code</h3>
          <label className={`flex items-center gap-3 px-3 py-2.5 rounded-md border cursor-pointer transition-colors ${
            honorAccepted ? 'bg-blue-50 border-blue-300' : 'bg-gray-50 border-gray-300'
          }`}>
            <input
              type="checkbox"
              checked={honorAccepted}
              onChange={onToggleHonor}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
            <span className={`text-sm font-medium ${honorAccepted ? 'text-blue-700' : 'text-gray-700'}`}>
              I agree to the Honor Code
            </span>
          </label>
          <p className="text-xs text-gray-400 mt-2 pl-1">
            You must check this box before entering your ratings or notes.
          </p>
        </div>

        {/* Overview */}
        <div className="border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Overview</h3>
          <div className="grid grid-cols-2 gap-3">
            {/* Current grade */}
            <div className="border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Current Grade
              </p>
              <p className="text-3xl font-bold text-gray-900">
                {currentGrade != null ? currentGrade.toFixed(2) : '—'}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Average of Standards 1–4 (25% each) · Teacher overrides Student
              </p>
            </div>

            {/* Honor Code status */}
            <div className="border border-gray-200 rounded-lg p-3">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                Honor Code
              </p>
              {honorAccepted ? (
                <p className="text-2xl text-blue-600">✓</p>
              ) : (
                <p className="text-2xl text-gray-300">✗</p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                {honorAccepted ? 'Accepted — rating entry enabled' : 'Check the box below to enable rating entry'}
              </p>
            </div>

            {/* Per-standard grades */}
            {standardGrades.map((sg, i) => (
              <div key={sg.standardId} className="border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                  Standard {i + 1}
                </p>
                <p className={`text-2xl font-bold ${sg.grade != null ? 'text-gray-900' : 'text-gray-400'}`}>
                  {sg.grade != null ? sg.grade.toFixed(2) : '—'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Class Snapshot */}
      <div className="border border-gray-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700">Class Snapshot <span className="text-gray-400 font-normal">(Read-only)</span></h3>
        <p className="text-xs text-gray-400 mt-0.5 mb-4">
          Teacher view shows full dashboard with class statistics.
        </p>
        <p className="text-xs font-semibold text-gray-600 text-center mb-2">
          Population score distribution (All Standards)
        </p>
        <div className="flex justify-center">
          <DonutChart
            standard={{ id: 0, name: '' }}
            scoreCounts={scoreCounts}
            centerLabel={totalScores}
            hideHeader
            hideLegend
          />
        </div>
        <div className="mt-2 space-y-1 max-w-[160px] mx-auto">
          {[4, 3, 2, 1].map((s) => (
            <div key={s} className="flex items-center gap-2 text-xs text-gray-600">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: SCORE_COLORS[s] }} />
              Score {s}: {scoreCounts[s] || 0}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
