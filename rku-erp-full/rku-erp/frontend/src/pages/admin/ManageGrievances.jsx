import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageGrievances() {
  const [grievances, setGrievances] = useState([])
  const [loading, setLoading] = useState(true)
  const [reply, setReply] = useState({ id: null, text: '' })

  useEffect(() => {
    fetchGrievances()
  }, [])

  const fetchGrievances = async () => {
    try {
      const r = await api.get('/admin/grievances')
      setGrievances(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleReply = async () => {
    if (!reply.text) return
    try {
      await api.put(`/admin/grievances/${reply.id}`, { status: 'Closed', admin_reply: reply.text })
      setReply({ id: null, text: '' })
      fetchGrievances()
    } catch (err) {
      alert('Error saving reply')
    }
  }

  return (
    <AdminLayout title="Manage Grievances">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="table-responsive">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="border border-red-700 px-4 py-2 text-left">Student</th>
                <th className="border border-red-700 px-4 py-2 text-left">Subject</th>
                <th className="border border-red-700 px-4 py-2 text-left">Category</th>
                <th className="border border-red-700 px-4 py-2 text-left">Priority</th>
                <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                <th className="border border-red-700 px-4 py-2 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-8">Loading...</td></tr>
              ) : grievances.length > 0 ? grievances.map((g) => (
                <tr key={g.id} className="table-row-hover">
                  <td className="border border-gray-200 px-4 py-2 font-medium">{g.student_name}</td>
                  <td className="border border-gray-200 px-4 py-2">
                    <p className="font-semibold">{g.subject}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{g.description}</p>
                    {g.admin_reply && (
                      <p className="text-[10px] text-red-700 mt-1 font-medium italic border-l-2 border-red-200 pl-2">Reply: {g.admin_reply}</p>
                    )}
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase">{g.category}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      g.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
                    }`}>{g.priority}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      g.status === 'Open' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>{g.status}</span>
                  </td>
                  <td className="border border-gray-200 px-4 py-2">
                    <div className="flex justify-center">
                      <button onClick={() => setReply({ id: g.id, text: g.admin_reply || '' })} className="p-1 text-blue-600 hover:bg-blue-50 rounded" title="Reply">💬</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={6} className="text-center py-8 text-gray-400 italic">No grievances found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {reply.id && (
          <div className="mt-6 p-4 bg-red-50 rounded-xl border border-red-100 animate-pulse-once">
            <h4 className="text-sm font-bold text-red-900 mb-3 uppercase tracking-wider">Reply to Grievance</h4>
            <textarea value={reply.text} onChange={e => setReply({ ...reply, text: e.target.value })}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none mb-3" rows="3" placeholder="Enter your response..." />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setReply({ id: null, text: '' })} className="px-4 py-1.5 text-xs border border-gray-300 rounded hover:bg-white transition">Cancel</button>
              <button onClick={handleReply} className="px-4 py-1.5 text-xs bg-red-700 text-white rounded hover:bg-red-800 transition">Save & Close</button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
