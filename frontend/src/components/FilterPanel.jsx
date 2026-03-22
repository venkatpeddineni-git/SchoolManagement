export default function FilterPanel({ filters, onChange, onClear, classes = [] }) {
  function set(key, value) {
    onChange({ ...filters, [key]: value })
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-1">
          <span>🔍</span> Filter Students
        </h2>
        <button
          onClick={onClear}
          className="text-xs font-medium text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md transition-colors"
        >
          Clear All
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
          <span>🔎</span> Search Students
        </p>
        <input
          type="text"
          value={filters.search}
          onChange={(e) => set('search', e.target.value)}
          placeholder="Type student name or email…"
          className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Grade Level */}
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
            <span>📊</span> Grade Level
          </p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="12"
              placeholder="Min"
              value={filters.gradeMin}
              onChange={(e) => set('gradeMin', e.target.value)}
              className="w-20 border border-gray-300 rounded-md px-2 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <span className="text-gray-400 text-sm">—</span>
            <input
              type="number"
              min="1"
              max="12"
              placeholder="Max"
              value={filters.gradeMax}
              onChange={(e) => set('gradeMax', e.target.value)}
              className="w-20 border border-gray-300 rounded-md px-2 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Class */}
        <div>
          <p className="text-xs font-medium text-gray-500 mb-1.5 flex items-center gap-1">
            <span>🏫</span> Class
          </p>
          <select
            value={filters.cls}
            onChange={(e) => set('cls', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
