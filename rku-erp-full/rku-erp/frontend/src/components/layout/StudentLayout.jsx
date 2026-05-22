import { useState } from 'react'
import Sidebar from './Sidebar'
import Header from './Header'

export default function StudentLayout({ children, title }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar — desktop always visible, mobile as overlay */}
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-auto">
          {/* Page title bar */}
          {title && (
            <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-2.5">
              <h1 className="text-sm md:text-base font-semibold text-gray-700">{title}</h1>
            </div>
          )}

          {/* Page content */}
          <div className="p-3 md:p-4 lg:p-5">
            {children}
          </div>

          {/* Footer */}
          <div className="border-t bg-white px-4 md:px-6 py-3 flex flex-col md:flex-row md:justify-between gap-1 text-xs text-gray-400">
            <span>2026 © Copyright | All Right Reserved</span>
            <div className="flex flex-wrap gap-2 md:gap-4">
              <a href="#" className="hover:text-red-500 transition">Cancellation and Fee Refund Policy</a>
              <a href="#" className="hover:text-red-500 transition">Privacy Policy</a>
              <a href="#" className="hover:text-red-500 transition">Terms and Conditions</a>
              <a href="#" className="hover:text-red-500 transition">Contacts US</a>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
