import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function LeaveApplicationPage() {
  const [view, setView] = useState('list')
  const [form, setForm] = useState({ leave_type: 'Sick Leave', from_date: '', to_date: '', reason: '' })
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    try {
      const r = await api.get('/student/leave-applications')
      setApplications(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.from_date || !form.to_date || !form.reason) return alert('Please fill all required fields')
    setLoading(true)
    try {
      await api.post('/student/leave', form)
      alert('Leave application submitted successfully!')
      setForm({ leave_type: 'Sick Leave', from_date: '', to_date: '', reason: '' })
      setView('list')
      fetchApplications()
    } catch (err) {
      alert('Error submitting leave application')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Leave Application">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('list')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'list' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            📋 My Applications
          </button>
          <button onClick={() => setView('add')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'add' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            ➕ Apply for Leave
          </button>
        </div>

        {view === 'add' ? (
          <form onSubmit={handleSubmit} className="animate-pulse-once">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Leave Type*</label>
                <select value={form.leave_type} onChange={e => setForm({...form, leave_type: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  <option>Sick Leave</option>
                  <option>Personal Leave</option>
                  <option>Emergency Leave</option>
                  <option>On-Duty (OD)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-1 block">From Date*</label>
                  <input required type="date" value={form.from_date} onChange={e => setForm({...form, from_date: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-700 mb-1 block">To Date*</label>
                  <input required type="date" value={form.to_date} onChange={e => setForm({...form, to_date: e.target.value})}
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-gray-700 mb-1 block">Reason for Leave*</label>
                <textarea required rows="4" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})}
                  placeholder="Explain why you need leave..."
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setView('list')} className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        ) : (
          <div className="table-responsive">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="table-header">
                  <th className="border border-red-700 px-4 py-2 text-left">Type</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Duration</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Reason</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {applications.length > 0 ? applications.map((a) => (
                  <tr key={a.id} className="table-row-hover">
                    <td className="border border-gray-200 px-4 py-2 font-medium">{a.leave_type}</td>
                    <td className="border border-gray-200 px-4 py-2 whitespace-nowrap">
                      {new Date(a.from_date).toLocaleDateString('en-GB')} - {new Date(a.to_date).toLocaleDateString('en-GB')}
                    </td>
                    <td className="border border-gray-200 px-4 py-2 truncate max-w-[200px]">{a.reason}</td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full font-medium ${
                        a.status === 'Approved' ? 'bg-green-100 text-green-700' : 
                        a.status === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                      }`}>{a.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={4} className="border border-gray-200 px-4 py-8 text-center text-gray-400 italic">
                      No leave applications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
