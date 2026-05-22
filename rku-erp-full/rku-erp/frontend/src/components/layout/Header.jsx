import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

export default function Header({ title, onMenuClick }) {
  const { logout, user } = useAuthStore()
  const navigate = useNavigate()
  const [showMenu, setShowMenu] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="header-gradient text-white px-3 md:px-5 py-2.5 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-2 md:gap-3">
        {/* Hamburger - mobile only */}
        <button
          onClick={onMenuClick}
          className="md:hidden text-white text-xl hover:opacity-80 transition p-1 rounded"
          aria-label="Toggle menu"
        >
          <i className="fa-solid fa-bars"></i>
        </button>
        <button className="text-white hover:opacity-80 transition hidden md:block" title="Refresh"><i className="fa-solid fa-rotate-right"></i></button>
        <span className="font-semibold text-xs md:text-sm tracking-wide truncate max-w-[140px] md:max-w-none">
          FACULTY OF TECHNOLOGY
        </span>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Notification bell */}
        <div className="relative mt-1">
          <button className="text-white hover:opacity-80 transition text-lg p-1" title="Notifications"><i className="fa-solid fa-bell"></i></button>
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
            0
          </span>
        </div>

        {/* User avatar + dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="w-8 h-8 rounded-full bg-white bg-opacity-25 flex items-center justify-center hover:bg-opacity-40 transition text-sm font-bold border-2 border-white border-opacity-40"
            title={user?.name}
          >
            {user?.name?.[0] || 'U'}
          </button>
          {showMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-10 bg-white text-gray-800 rounded-xl shadow-2xl w-52 z-50 py-1 border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 bg-gradient-to-r from-red-50 to-red-50 border-b border-gray-100">
                  <p className="font-semibold text-sm text-gray-800 truncate">{user?.name}</p>
                  <p className="text-xs text-red-700 capitalize font-medium">{user?.role}</p>
                </div>
                <button
                  onClick={() => { navigate('/student/profile'); setShowMenu(false) }}
                  className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm transition flex items-center gap-2"
                >
                  <i className="fa-solid fa-user w-4 text-center"></i> My Profile
                </button>
                <button
                  onClick={() => { navigate('/student'); setShowMenu(false) }}
                  className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm transition flex items-center gap-2"
                >
                  <i className="fa-solid fa-house w-4 text-center"></i> Dashboard
                </button>
                <div className="border-t border-gray-100 mt-1" />
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 hover:bg-red-50 text-sm text-red-600 transition flex items-center gap-2"
                >
                  <i className="fa-solid fa-arrow-right-from-bracket w-4 text-center"></i> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
