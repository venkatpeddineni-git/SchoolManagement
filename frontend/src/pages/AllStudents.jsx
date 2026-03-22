import { useEffect, useMemo, useState } from 'react'
import Navbar from '../components/Navbar'
import FilterPanel from '../components/FilterPanel'
import StudentTable from '../components/StudentTable'
import { getStudents, getClasses, getStandards } from '../lib/api'

const DEFAULT_FILTERS = {
  search: '',
  gradeMin: '',
  gradeMax: '',
  cls: '',
}

export default function AllStudents() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [standards, setStandards] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filters, setFilters] = useState(DEFAULT_FILTERS)

  useEffect(() => {
    Promise.all([getStudents(), getClasses(), getStandards()])
      .then(([s, c, std]) => {
        setStudents(s)
        setClasses(c)
        setStandards(std)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return students.filter((s) => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        const nameMatch  = (s.name  ?? '').toLowerCase().includes(q)
        const emailMatch = (s.email ?? '').toLowerCase().includes(q)
        if (!nameMatch && !emailMatch) return false
      }
      if (filters.gradeMin !== '' && s.grade < Number(filters.gradeMin)) return false
      if (filters.gradeMax !== '' && s.grade > Number(filters.gradeMax)) return false
      if (filters.cls && !(s.classNames || []).includes(filters.cls)) return false
      return true
    })
  }, [filters, students])

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-6">
        <div className="mb-5">
          <h1 className="text-xl font-bold text-gray-900">All Students Overview</h1>
          {!loading && !error && (
            <p className="text-sm text-gray-500 mt-0.5">
              Showing <span className="font-semibold text-gray-700">{filtered.length}</span> of{' '}
              <span className="font-semibold text-gray-700">{students.length}</span> students.
              Click ▶ to expand and view score details for each student.
            </p>
          )}
        </div>

        <FilterPanel
          filters={filters}
          onChange={setFilters}
          onClear={() => setFilters(DEFAULT_FILTERS)}
          classes={classes}
        />

        {loading && (
          <div className="bg-white border border-gray-200 rounded-lg py-16 text-center text-sm text-gray-400">
            Loading students…
          </div>
        )}

        {error && (
          <div className="bg-white border border-red-200 rounded-lg py-16 text-center text-sm text-red-500">
            {error}
          </div>
        )}

        {!loading && !error && (
          <StudentTable students={filtered} standards={standards} />
        )}
      </main>
    </div>
  )
}
