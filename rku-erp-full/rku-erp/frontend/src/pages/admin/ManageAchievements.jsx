import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageAchievements() {
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    try {
      const r = await api.get('/admin/achievements')
      setAchievements(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/admin/achievements/${id}`, { status })
      fetchAchievements()
    } catch (err) {
      alert('Error updating status')
    }
  }

  return (
    <AdminLayout title="Manage Achievements">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="table-responsive">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="border border-red-700 px-4 py-2 text-left">Student</th>
                <th className="border border-red-700 px-4 py-2 text-left">Title</th>
                <th className="border border-red-700 px-4 py-2 text-left">Category</th>
                <th className="border border-red-700 px-4 py-2 text-left">Date</th>
                <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                <th className="border border-red-700 px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
              ) : achievements.length > 0 ? achievements.map((a) => (
                <tr key={a.id} className="table-row-hover">
                  <td className="border border-gray-200 px-4 py-2 font-medium">{a.student_name}</td>
                  <td className="border border-gray-200 px-4 py-2">{a.title}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className="bg-red-50 text-red-800 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">{a.category}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">{new Date(a.date).toLocaleDateString('en-GB')}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      a.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                      a.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>{a.status}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <div className="flex justify-center gap-2">
                      <button onClick={() => handleStatus(a.id, 'Approved')} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Approve">✅</button>
                      <button onClick={() => handleStatus(a.id, 'Rejected')} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Reject">❌</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400 italic">No achievements found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
