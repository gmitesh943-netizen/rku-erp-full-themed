import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data))
      .catch(console.error)
  }, [])

  const Card = ({ icon, title, value, color, path }) => (
    <div 
      onClick={() => path && navigate(path)}
      className={`bg-white rounded-xl shadow-sm p-5 flex items-center gap-4 transition-all duration-200 border border-transparent ${path ? 'cursor-pointer hover:shadow-md hover:border-gray-100 hover:-translate-y-0.5' : ''}`}
    >
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-white text-2xl shadow-md ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-500 text-[10px] uppercase tracking-wider font-semibold">{title}</p>
        <p className="text-2xl font-bold text-gray-800">{value ?? '—'}</p>
      </div>
    </div>
  )

  const dashboardIcons = {
    students: <i className="fa-solid fa-users text-2xl"></i>,
    attendance: <i className="fa-solid fa-clipboard-user text-2xl"></i>,
    fees: <i className="fa-solid fa-indian-rupee-sign text-2xl"></i>,
    grievances: <i className="fa-solid fa-circle-exclamation text-2xl"></i>,
    feedback: <i className="fa-solid fa-comments text-2xl"></i>
  }

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-6">
        <Card icon={dashboardIcons.students} title="Total Students" value={stats?.total_students} color="bg-red-500" path="/admin/students" />
        <Card icon={dashboardIcons.attendance} title="Avg Attendance" value={stats?.avg_attendance ? stats.avg_attendance + '%' : '0%'} color="bg-red-600" path="/admin/attendance" />
        <Card icon={dashboardIcons.fees} title="Fees Collected" value={stats?.fees_collected ? '₹' + Number(stats.fees_collected).toLocaleString() : '₹0'} color="bg-emerald-500" path="/admin/fees" />
        <Card icon={dashboardIcons.grievances} title="Open Grievances" value={stats?.open_grievances || 0} color="bg-orange-500" path="/admin/grievances" />
        <Card icon={dashboardIcons.feedback} title="Faculty Feedback" value={stats?.total_feedback || 0} color="bg-purple-600" path="/admin/feedback" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-gray-800 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-red-700 rounded-full"></span>
              <i className="fa-solid fa-clipboard-list text-gray-500"></i> Recent Students
            </h3>
            <button onClick={() => navigate('/admin/students')} className="text-[10px] text-red-700 font-bold hover:underline">VIEW ALL</button>
          </div>
          {stats?.recent_students?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-50 text-[10px] uppercase tracking-wider">
                    <th className="pb-3 text-left font-semibold">Name</th>
                    <th className="pb-3 text-left font-semibold">Enrollment</th>
                    <th className="pb-3 text-left font-semibold">Course</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_students.map((s, i) => (
                    <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition cursor-pointer" onClick={() => navigate(`/admin/students/edit/${s.id}`)}>
                      <td className="py-3 font-medium text-gray-700">{s.name}</td>
                      <td className="py-3 text-gray-500 font-mono">{s.enrollment_no}</td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-[10px] font-bold">{s.course}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-gray-400 text-sm py-10 text-center italic">No students found yet</p>}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span className="w-1.5 h-4 bg-red-700 rounded-full"></span>
            <i className="fa-solid fa-bullhorn text-gray-500"></i> Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { label: 'Add New Student', path: '/admin/students/add', icon: <i className="fa-solid fa-user-plus"></i>, color: 'bg-blue-50 text-blue-600' },
              { label: 'Update Attendance', path: '/admin/attendance', icon: <i className="fa-solid fa-clipboard-user"></i>, color: 'bg-green-50 text-green-600' },
              { label: 'Post Results', path: '/admin/results', icon: <i className="fa-solid fa-file-contract"></i>, color: 'bg-purple-50 text-purple-600' },
              { label: 'Manage Fees', path: '/admin/fees', icon: <i className="fa-solid fa-coins"></i>, color: 'bg-emerald-50 text-emerald-600' },
              { label: 'Exam Forms', path: '/admin/exam-forms', icon: <i className="fa-solid fa-file-signature"></i>, color: 'bg-red-50 text-red-600' },
              { label: 'View Feedback', path: '/admin/feedback', icon: <i className="fa-solid fa-star"></i>, color: 'bg-orange-50 text-orange-600' },
              { label: 'Grievances', path: '/admin/grievances', icon: <i className="fa-solid fa-lightbulb"></i>, color: 'bg-red-50 text-red-600' },
            ].map(a => (
              <button 
                key={a.path} 
                onClick={() => navigate(a.path)} 
                className="w-full text-left px-4 py-3 rounded-xl bg-white hover:bg-gray-50 text-[11px] font-bold text-gray-700 transition border border-gray-100 hover:border-gray-200 hover:shadow-sm flex items-center gap-3 group"
              >
                <div className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md ${a.color}`}>
                  <span className="text-sm">{a.icon}</span>
                </div>
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
