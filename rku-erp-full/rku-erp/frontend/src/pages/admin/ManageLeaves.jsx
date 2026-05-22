import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageLeaves() {
  const [leaves, setLeaves] = useState([])
  const [loading, setLoading] = useState(true)
  const [review, setReview] = useState({ id: null, status: '', remarks: '' })

  useEffect(() => {
    fetchLeaves()
  }, [])

  const fetchLeaves = async () => {
    try {
      const r = await api.get('/admin/leave-applications')
      setLeaves(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async () => {
    if (!review.status) return
    try {
      await api.put(`/admin/leave-applications/${review.id}`, { status: review.status, admin_remarks: review.remarks })
      setReview({ id: null, status: '', remarks: '' })
      fetchLeaves()
    } catch (err) {
      alert('Error saving review')
    }
  }

  return (
    <AdminLayout title="Manage Leaves">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="table-responsive">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="border border-red-700 px-4 py-2 text-left">Student</th>
                <th className="border border-red-700 px-4 py-2 text-left">Leave Type</th>
                <th className="border border-red-700 px-4 py-2 text-left">Dates</th>
                <th className="border border-red-700 px-4 py-2 text-left">Reason</th>
                <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                <th className="border border-red-700 px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
              ) : leaves.length > 0 ? leaves.map((l) => (
                <tr key={l.id} className="table-row-hover">
                  <td className="border border-gray-200 px-4 py-2">
                    <p className="font-bold">{l.student_name}</p>
                    <p className="text-[10px] text-gray-400">{l.enrollment_no}</p>
                  </td>
                  <td className="border border-gray-200 px-4 py-2 font-medium">{l.leave_type}</td>
                  <td className="border border-gray-200 px-4 py-2 whitespace-nowrap text-[10px]">
                    {new Date(l.from_date).toLocaleDateString('en-GB')} to<br/>{new Date(l.to_date).toLocaleDateString('en-GB')}
                  </td>
                  <td className="border border-gray-200 px-4 py-2 italic text-gray-600">"{l.reason}"</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      l.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                      l.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                    }`}>{l.status}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <div className="flex justify-center gap-1">
                      <button onClick={() => setReview({ id: l.id, status: 'Approved', remarks: l.admin_remarks || '' })} className="p-1 text-green-600 hover:bg-green-50 rounded">✅</button>
                      <button onClick={() => setReview({ id: l.id, status: 'Rejected', remarks: l.admin_remarks || '' })} className="p-1 text-red-600 hover:bg-red-50 rounded">❌</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400 italic">No leave applications found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {review.id && (
          <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-200 animate-pulse-once">
            <h4 className="text-sm font-bold text-gray-700 mb-3 uppercase tracking-wider">Review Leave: {review.status}</h4>
            <textarea value={review.remarks} onChange={e => setReview({ ...review, remarks: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none mb-3" rows="2" placeholder="Add optional remarks..." />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setReview({ id: null, status: '', remarks: '' })} className="px-4 py-1.5 text-xs border border-gray-300 rounded hover:bg-white transition">Cancel</button>
              <button onClick={handleReview} className={`px-4 py-1.5 text-xs text-white rounded transition ${review.status === 'Approved' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}>
                Confirm {review.status}
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
