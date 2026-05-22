import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    api.get('/student/announcements')
      .then(r => setAnnouncements(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = announcements.filter(a =>
    a.title?.toLowerCase().includes(search.toLowerCase()) ||
    a.content?.toLowerCase().includes(search.toLowerCase())
  )

  const formatDate = (d) => {
    if (!d) return '-'
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  }

  return (
    <StudentLayout title="Announcements">
      <div className="bg-white rounded-lg shadow-sm p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl text-gray-500"><i className="fa-solid fa-bell"></i></span>
            <h2 className="text-sm font-semibold text-gray-700">All Announcements</h2>
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2 py-0.5 rounded-full">
              {filtered.length}
            </span>
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search announcements..."
            className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-700 w-56"
          />
        </div>

        {/* Table */}
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              <th className="px-3 py-2 text-left border border-red-700 w-14">Sr. No.</th>
              <th className="px-3 py-2 text-left border border-red-700">Title</th>
              <th className="px-3 py-2 text-left border border-red-700 w-28">Date</th>
              <th className="px-3 py-2 text-left border border-red-700">Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-2xl animate-pulse text-gray-400"><i className="fa-solid fa-bell"></i></span>
                    <span>Loading announcements...</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-8 text-gray-400">
                  <div className="flex flex-col items-center gap-2">
                    <span className="text-2xl text-gray-400"><i className="fa-solid fa-envelope-open"></i></span>
                    <span>No announcements found</span>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((a, i) => (
                <>
                  <tr
                    key={a.id}
                    className={`cursor-pointer hover:bg-red-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50'}`}
                    onClick={() => setExpanded(expanded === a.id ? null : a.id)}
                  >
                    <td className="px-3 py-2 border border-gray-200 text-center">{i + 1}</td>
                    <td className="px-3 py-2 border border-gray-200 font-medium text-gray-800">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0"></span>
                        {a.title}
                      </div>
                    </td>
                    <td className="px-3 py-2 border border-gray-200 text-gray-600">
                      {formatDate(a.date)}
                    </td>
                    <td className="px-3 py-2 border border-gray-200 text-red-700">
                      <span className="flex items-center gap-1 text-xs cursor-pointer">
                        {expanded === a.id ? '▲ Hide' : '▼ View'}
                      </span>
                    </td>
                  </tr>
                  {expanded === a.id && (
                    <tr key={`exp-${a.id}`}>
                      <td colSpan={4} className="px-4 py-3 border border-gray-200 bg-red-50">
                        <div className="flex items-start gap-2">
                          <span className="text-red-500 mt-0.5"><i className="fa-solid fa-bullhorn"></i></span>
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {a.content || 'No additional details available.'}
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  )
}
