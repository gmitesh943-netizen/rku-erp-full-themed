import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StudentLayout from '../../components/layout/StudentLayout'
import useAuthStore from '../../store/authStore'
import api from '../../api'

export default function StudentHome() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/student/dashboard')
      .then(r => setStats(r.data))
      .catch(console.error)
  }, [])

  return (
    <StudentLayout title="Dashboard">
      {/* Top Banner Cards */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-gradient-to-r from-red-400 to-red-500 rounded-xl p-4 flex items-center justify-between text-white shadow">
          <h3 className="text-lg font-bold">Syllabus</h3>
          <button onClick={() => navigate('/student/lessonplan')}
            className="bg-white text-red-500 px-4 py-1 rounded-full text-xs font-semibold hover:bg-red-50 transition flex items-center gap-1">
            View <span><i className="fa-solid fa-eye"></i></span>
          </button>
        </div>
        <div className="bg-gradient-to-r from-red-400 to-red-500 rounded-xl p-4 flex items-center justify-between text-white shadow">
          <h3 className="text-lg font-bold">Time-Table</h3>
          <button onClick={() => navigate('/student/timetable')}
            className="bg-white text-red-500 px-4 py-1 rounded-full text-xs font-semibold hover:bg-red-50 transition flex items-center gap-1">
            View <span><i className="fa-solid fa-eye"></i></span>
          </button>
        </div>
      </div>

      {/* Info Cards Row */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition"
          onClick={() => navigate('/student/internal-result')}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Internal Exam Result</p>
            <span className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600"><i className="fa-solid fa-file-lines"></i></span>
          </div>
          <p className="text-base font-bold text-gray-800">Internal Exam Result</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition"
          onClick={() => navigate('/student/attendance/lecture')}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Attendance Details</p>
            <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600"><i className="fa-solid fa-chart-simple"></i></span>
          </div>
          <p className="text-base font-bold text-gray-800">Last 30 days Attendance {stats?.attendance_percent ?? '-'}%</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-4 cursor-pointer hover:shadow-md transition"
          onClick={() => navigate('/student/exam/result')}>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">Result & Reassessment</p>
            <span className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-700"><i className="fa-solid fa-clipboard"></i></span>
          </div>
          <p className="text-base font-bold text-gray-800">Result & Reassessment</p>
        </div>
      </div>

      {/* CGPA Card */}
      <div className="mb-4">
        <div className="bg-white rounded-xl shadow-sm p-4 max-w-sm">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-gray-400">CGPA & Total backlogs</p>
            <span className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600"><i className="fa-solid fa-graduation-cap"></i></span>
          </div>
          <p className="text-base font-bold text-gray-800">CGPA : 7.42 &</p>
          <p className="text-base font-bold text-gray-800">Total backlogs : 0</p>
        </div>
      </div>

      {/* Recent Announcements */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <h3 className="font-semibold text-gray-700 mb-4">Recent Announcement</h3>
        {stats?.announcements?.length ? (
          <div className="space-y-4">
            {stats.announcements.map((a, i) => (
              <div key={i} className="border border-gray-100 rounded-lg p-4 hover:border-red-200 transition">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-700 flex-shrink-0">
                    <i className="fa-solid fa-bullhorn text-lg"></i>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-red-800 mb-1">{a.title}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-blue-500 cursor-pointer hover:underline">View Attachment</span>
                      <span className="text-xs text-gray-400">Announced by : RK University</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-gray-400 flex-shrink-0">{a.date}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm">No announcements at this time.</p>
        )}

        {stats?.announcements?.length > 0 && (
          <div className="text-center mt-4">
            <button onClick={() => navigate('/student/announcements')}
              className="bg-gradient-to-r from-red-500 to-red-500 text-white px-6 py-2 rounded text-xs font-medium hover:opacity-90 transition shadow">
              Read More
            </button>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
