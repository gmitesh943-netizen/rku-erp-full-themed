import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageHostel() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const r = await api.get('/admin/hostel-requests')
      setRequests(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatus = async (id, status) => {
    try {
      await api.put(`/admin/hostel-requests/${id}`, { status })
      fetchRequests()
    } catch (err) {
      alert('Error updating status')
    }
  }

  return (
    <AdminLayout title="Manage Hostel">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="table-responsive">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="border border-red-700 px-4 py-2 text-left">Student</th>
                <th className="border border-red-700 px-4 py-2 text-left">Academic Year</th>
                <th className="border border-red-700 px-4 py-2 text-left">Hostel Type</th>
                <th className="border border-red-700 px-4 py-2 text-left">Preference</th>
                <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                <th className="border border-red-700 px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
              ) : requests.length > 0 ? requests.map((r) => (
                <tr key={r.id} className="table-row-hover">
                  <td className="border border-gray-200 px-4 py-2">
                    <p className="font-bold">{r.student_name}</p>
                    <p className="text-[10px] text-gray-400">{r.enrollment_no}</p>
                  </td>
                  <td className="border border-gray-200 px-4 py-2 font-medium">{r.academic_year}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">{r.hostel_type}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2 italic text-gray-600">{r.room_preference}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      r.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                      r.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>{r.status}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => handleStatus(r.id, 'Approved')} className="p-1 text-green-600 hover:bg-green-50 rounded" title="Approve">✅</button>
                      <button onClick={() => handleStatus(r.id, 'Rejected')} className="p-1 text-red-600 hover:bg-red-50 rounded" title="Reject">❌</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400 italic">No hostel requests found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
