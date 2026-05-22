import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const adminMenu = [
  { icon: <i className="fa-solid fa-chart-pie"></i>, label: 'Dashboard', path: '/admin' },
  { icon: <i className="fa-solid fa-users"></i>, label: 'Students', path: '/admin/students' },
  { icon: <i className="fa-solid fa-clipboard-user"></i>, label: 'Attendance', path: '/admin/attendance' },
  { icon: <i className="fa-solid fa-square-poll-vertical"></i>, label: 'Results', path: '/admin/results' },
  { icon: <i className="fa-solid fa-coins"></i>, label: 'Fees', path: '/admin/fees' },
  { icon: <i className="fa-solid fa-calendar-week"></i>, label: 'Timetable', path: '/admin/timetable' },
  { icon: <i className="fa-solid fa-calendar-days"></i>, label: 'Holidays', path: '/admin/holidays' },
  { icon: <i className="fa-solid fa-bullhorn"></i>, label: 'Announcements', path: '/admin/announcements' },
]

export default function AdminLayout({ children, title }) {
  const { logout, user } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [showMenu, setShowMenu] = useState(false)
  const [mobileSidebar, setMobileSidebar] = useState(false)

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-gray-100 text-center">
        <img src="/rku_logo.png" alt="RK University" className="h-10 mx-auto object-contain" />
        <div className="mt-1.5 text-xs text-red-700 font-semibold tracking-wider">ADMIN PANEL</div>
      </div>
      <nav className="flex-1 py-2 px-1.5 overflow-y-auto">
        {adminMenu.map(item => (
          <button
            key={item.path}
            onClick={() => { navigate(item.path); setMobileSidebar(false) }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all duration-150 mb-0.5
              ${location.pathname === item.path
                ? 'bg-gradient-to-r from-red-50 to-red-50 text-red-700 font-semibold border-r-2 border-red-700'
                : 'text-gray-700 hover:bg-red-50 hover:text-red-800'
              }`}
          >
            <span className={`w-7 h-7 flex items-center justify-center rounded-lg text-base flex-shrink-0
              ${location.pathname === item.path ? 'bg-red-100' : 'bg-gray-100'}`}>
              {item.icon}
            </span>
            <span className="truncate text-xs">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-48 bg-white border-r border-gray-200 flex-col shadow-sm flex-shrink-0">
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebar && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="sidebar-overlay" onClick={() => setMobileSidebar(false)} />
          <div className="relative w-56 bg-white h-full shadow-2xl slide-in z-50">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <div className="header-gradient text-white px-3 md:px-5 py-2.5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMobileSidebar(true)}
              className="md:hidden text-white text-xl hover:opacity-80 transition p-1 rounded"
            >☰</button>
            <span className="font-semibold text-xs md:text-sm tracking-wide truncate">
              FACULTY OF TECHNOLOGY — ADMIN
            </span>
          </div>
          <div className="relative flex items-center gap-2">
            <span className="hidden md:block text-xs text-white text-opacity-80">{user?.name}</span>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 rounded-full bg-white bg-opacity-25 flex items-center justify-center hover:bg-opacity-40 transition text-sm font-bold border-2 border-white border-opacity-40"
            >
              {user?.name?.[0] || 'A'}
            </button>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-10 bg-white text-gray-800 rounded-xl shadow-2xl w-48 z-50 py-1 border border-gray-100 overflow-hidden">
                  <div className="px-4 py-3 bg-gradient-to-r from-red-50 to-red-50 border-b">
                    <p className="font-semibold text-sm truncate">{user?.name}</p>
                    <p className="text-xs text-red-700 capitalize">Administrator</p>
                  </div>
                  <button
                    onClick={() => { logout(); navigate('/login') }}
                    className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm text-red-600 transition flex items-center gap-2"
                  >
                    <span><i className="fa-solid fa-arrow-right-from-bracket"></i></span> Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          {title && (
            <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-2.5">
              <h1 className="text-sm md:text-base font-semibold text-gray-700">{title}</h1>
            </div>
          )}
          <div className="p-3 md:p-4 lg:p-5">{children}</div>
        </main>
      </div>
    </div>
  )
}
