import { useState } from 'react'
import Navbar from '../components/Navbar'
import StudentsTab from '../components/admin/StudentsTab'
import TeachersTab from '../components/admin/TeachersTab'
import ClassesTab from '../components/admin/ClassesTab'

const TABS = [
  { id: 'Students',  label: '🎓 Students' },
  { id: 'Teachers',  label: '🏫 Teachers' },
  { id: 'Classes',   label: '📚 Classes'  },
]

export default function AdminPanel() {
  const [innerTab, setInnerTab] = useState('Students')

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">

          {/* Page title */}
          <h1 className="text-lg font-bold text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-500 mb-5">Manage teachers, students, and classes.</p>

          {/* Inner tab bar */}
          <div className="flex border-b border-gray-200 mb-6 gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setInnerTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
                  innerTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {innerTab === 'Students' && <StudentsTab />}
          {innerTab === 'Teachers' && <TeachersTab />}
          {innerTab === 'Classes'  && <ClassesTab />}
        </div>
      </main>
    </div>
  )
}
