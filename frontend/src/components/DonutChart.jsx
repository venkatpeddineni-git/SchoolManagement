import { PieChart, Pie, Cell } from 'recharts'

const SCORE_COLORS = {
  4: '#16a34a',
  3: '#86efac',
  2: '#facc15',
  1: '#f87171',
}

export default function DonutChart({ standard, scoreCounts, centerLabel, hideHeader, hideLegend }) {
  const total = centerLabel ?? [4, 3, 2, 1].reduce((sum, s) => sum + (scoreCounts[s] || 0), 0)

  const slices = [4, 3, 2, 1]
    .map((score) => ({ score, value: scoreCounts[score] || 0, color: SCORE_COLORS[score] }))
    .filter((d) => d.value > 0)

  const displaySlices = slices.length > 0 ? slices : [{ score: 0, value: 1, color: '#e5e7eb' }]

  return (
    <div className={hideHeader ? '' : 'bg-white border border-gray-200 rounded-lg p-4'}>
      {!hideHeader && (
        <>
          <h3 className="text-sm font-semibold text-gray-700 mb-1">
            Standard {standard.id}: {standard.name}{' '}
            <span className="font-normal text-gray-500">(Filtered)</span>
          </h3>
          <p className="text-xs text-gray-500 font-medium mb-3 text-center">Score Distribution</p>
        </>
      )}

      <div className="flex flex-col items-center">
        <div className="relative" style={{ width: 180, height: 180 }}>
          <PieChart width={180} height={180}>
            <Pie
              data={displaySlices}
              cx={90}
              cy={90}
              innerRadius={52}
              outerRadius={82}
              dataKey="value"
              startAngle={90}
              endAngle={-270}
              strokeWidth={0}
            >
              {displaySlices.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
          {/* Center label via CSS — avoids Recharts viewBox issues */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
              lineHeight: 1,
            }}
          >
            <span style={{ fontSize: 26, fontWeight: 700, color: '#374151' }}>{total}</span>
          </div>
        </div>

        {!hideLegend && (
          <div className="mt-1 space-y-0.5 w-full max-w-[160px]">
            {[4, 3, 2, 1].map((score) => (
              <div key={score} className="flex items-center gap-2 text-xs text-gray-600">
                <span
                  className="inline-block w-3 h-3 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: SCORE_COLORS[score] }}
                />
                Score {score}: {scoreCounts[score] || 0}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
