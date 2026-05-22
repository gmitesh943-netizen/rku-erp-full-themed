import React, { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

const QUESTIONS = [
  'Punctuality & Regularity',
  'Concept Clarity',
  'Student Participation',
  'Teaching Aids/Materials',
  'Approachability',
  'Timely Feedback',
  'Overall Quality',
]

export default function ManageFeedback() {
  const [feedback, setFeedback] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  useEffect(() => {
    api.get('/admin/feedback')
      .then(r => setFeedback(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = feedback.filter(f => 
    f.faculty_name?.toLowerCase().includes(search.toLowerCase()) ||
    f.course_code?.toLowerCase().includes(search.toLowerCase()) ||
    f.student_name?.toLowerCase().includes(search.toLowerCase())
  )

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <AdminLayout title="Faculty Feedback Management">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="p-4 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/50">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <span className="w-2 h-5 bg-red-700 rounded-full"></span>
            Student Feedback Submissions
          </h3>
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search faculty, course..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none transition"
            />
            <span className="absolute left-3 top-2.5 text-gray-400 text-sm">🔍</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                <th className="px-6 py-4">Faculty & Course</th>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4 text-center">Avg Rating</th>
                <th className="px-6 py-4">Remarks</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={6} className="text-center py-20"><div className="animate-spin inline-block w-6 h-6 border-2 border-red-700 border-t-transparent rounded-full mb-2"></div><p className="text-gray-400">Loading feedback...</p></td></tr>
              ) : filtered.length > 0 ? filtered.map((f) => {
                const individualRatings = typeof f.ratings === 'string' ? JSON.parse(f.ratings) : f.ratings;
                return (
                  <React.Fragment key={f.id}>
                    <tr className={`hover:bg-red-50/30 transition-colors cursor-pointer ${expandedId === f.id ? 'bg-red-50/50' : ''}`} onClick={() => toggleExpand(f.id)}>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-900">{f.faculty_name}</div>
                        <div className="text-red-700 font-medium text-[10px] uppercase tracking-tight">{f.course_code}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{f.student_name}</td>
                      <td className="px-6 py-4 text-center">
                        <div className={`inline-flex items-center justify-center w-12 h-8 rounded-lg font-bold text-sm ${
                          f.avg_rating >= 4 ? 'bg-green-100 text-green-700' : 
                          f.avg_rating >= 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {Number(f.avg_rating).toFixed(1)}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="line-clamp-1 italic text-gray-500 max-w-[200px]">{f.remarks || '—'}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {new Date(f.created_at).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <span className={`transition-transform duration-200 inline-block ${expandedId === f.id ? 'rotate-180' : ''}`}>▼</span>
                      </td>
                    </tr>
                    {expandedId === f.id && (
                      <tr className="bg-gray-50/50 border-x-4 border-red-700">
                        <td colSpan={6} className="px-6 py-6 shadow-inner">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Detailed Ratings</h4>
                              <div className="space-y-3">
                                {QUESTIONS.map((q, i) => (
                                  <div key={i} className="flex items-center justify-between gap-4">
                                    <span className="text-gray-600 flex-1">{q}</span>
                                    <div className="flex gap-1">
                                      {[1,2,3,4,5].map(star => (
                                        <span key={star} className={`text-sm ${individualRatings && individualRatings[i] >= star ? 'text-yellow-500' : 'text-gray-200'}`}>★</span>
                                      ))}
                                    </div>
                                    <span className="w-6 text-right font-bold text-gray-700">{individualRatings ? individualRatings[i] : '—'}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                            <div className="flex flex-col">
                              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Student Remarks</h4>
                              <div className="flex-1 bg-white p-4 rounded-xl border border-gray-100 italic text-gray-600 text-sm shadow-sm">
                                {f.remarks ? `"${f.remarks}"` : 'No additional remarks provided by the student.'}
                              </div>
                              <div className="mt-4 flex justify-between items-center text-[10px] text-gray-400">
                                <span>Submitted on: {new Date(f.created_at).toLocaleString('en-GB')}</span>
                                <span>ID: #{f.id}</span>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              }) : (
                <tr><td colSpan={6} className="text-center py-20 text-gray-400 italic">No feedback matching your search was found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-400 flex justify-between items-center">
          <span>Showing {filtered.length} feedback entries</span>
          <div className="flex gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
