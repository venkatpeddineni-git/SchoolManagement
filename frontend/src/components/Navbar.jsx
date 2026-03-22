import { useNavigate, useLocation } from 'react-router-dom'

const ALL_TABS = [
  { label: 'Admin Panel',  path: '/admin', adminOnly: true  },
  { label: 'All Students', path: '/',      adminOnly: false },
]

export default function Navbar() {
  const navigate     = useNavigate()
  const { pathname } = useLocation()
  const userName     = localStorage.getItem('userName') || 'User'
  const userRole     = localStorage.getItem('userRole') || ''
  const isAdmin      = userRole === 'ADMIN'
  const isTeacher    = userRole === 'TEACHER'

  // Non-admin users (students/teachers) have their own in-page navigation
  const visibleTabs = isAdmin ? ALL_TABS.filter((tab) => !tab.adminOnly || isAdmin) : []

  function handleLogout() {
    localStorage.clear()
    window.location.replace('/login.html')
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 flex items-center justify-between h-12">
        <nav className="flex items-center gap-1">
          {visibleTabs.map((tab) => {
            const active =
              tab.path === '/'
                ? pathname === '/'
                : pathname.startsWith(tab.path)
            return (
              <button
                key={tab.label}
                onClick={() => navigate(tab.path)}
                className={`px-4 py-2 text-sm rounded-md transition-colors ${
                  active
                    ? 'font-semibold text-white bg-gray-900'
                    : 'font-normal text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <span className="text-xs font-semibold text-white bg-blue-600 px-2 py-0.5 rounded-full">
              ADMIN
            </span>
          )}
          {isTeacher && (
            <span className="text-xs font-semibold text-white bg-emerald-600 px-2 py-0.5 rounded-full">
              TEACHER
            </span>
          )}
          <span className="text-sm text-gray-500">
            Welcome, <span className="font-medium text-gray-700">{userName}</span>
          </span>
          <button
            onClick={handleLogout}
            className="text-xs text-red-600 hover:text-red-700 font-medium border border-red-200 hover:border-red-300 rounded-md px-3 py-1 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </header>
  )
}
