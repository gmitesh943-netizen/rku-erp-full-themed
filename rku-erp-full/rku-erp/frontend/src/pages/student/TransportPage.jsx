import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import useAuthStore from '../../store/authStore'
import api from '../../api'

export default function TransportPage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    academicYear: '2024-2025',
    route: '',
    boardingPoint: '',
  })
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    try {
      const r = await api.get('/student/transport-requests')
      setRequests(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.route || !form.boardingPoint) return alert('Please fill all required fields')
    setLoading(true)
    try {
      await api.post('/student/transport', form)
      alert('Transport request submitted successfully!')
      setForm({ ...form, route: '', boardingPoint: '' })
      fetchRequests()
    } catch (err) {
      alert('Error submitting request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Transport Request">
      <div className="bg-white rounded-lg shadow-sm p-6 card-hover">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-sm font-medium text-gray-700">Enrollment Number</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={user?.enrollment_no || '-'} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Student Name</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={user?.name || '-'} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Academic Year*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.academicYear} onChange={e => setForm({...form, academicYear: e.target.value})}>
              <option value="2024-2025">2024-2025</option>
              <option value="2025-2026">2025-2026</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Route*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.route} onChange={e => setForm({...form, route: e.target.value})}>
              <option value="">Select Route</option>
              <option value="Route 1 - Rajkot City">Route 1 - Rajkot City</option>
              <option value="Route 2 - Gondal">Route 2 - Gondal</option>
              <option value="Route 3 - Morbi">Route 3 - Morbi</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Boarding Point*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.boardingPoint} onChange={e => setForm({...form, boardingPoint: e.target.value})}>
              <option value="">Select Boarding Point</option>
              <option value="BP1 - Main Gate">BP1 - Main Gate</option>
              <option value="BP2 - Circle">BP2 - Circle</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end mb-6">
          <button onClick={handleSubmit} disabled={loading} className="btn-primary">
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Previous Transport Requests</h3>
          <div className="table-responsive">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="table-header">
                  <th className="border border-red-700 px-4 py-2 text-left">Sr. No.</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Academic Year</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Route</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Boarding Point</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.length > 0 ? requests.map((r, i) => (
                  <tr key={r.id} className="table-row-hover">
                    <td className="border border-gray-200 px-4 py-2">{i + 1}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.academic_year}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.route}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.boarding_point}</td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className={r.status === 'Approved' ? 'status-success' : 'text-orange-500 font-medium'}>{r.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="border border-gray-200 px-4 py-4 text-center text-gray-400 italic">
                      No transport requests found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
