import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import useAuthStore from '../../store/authStore'
import api from '../../api'

export default function TransportChangePage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    academicYear: '2024-2025',
    route: 'Route 1 - Rajkot City',
    boardingPoint: 'BP1 - Main Gate',
    newRoute: '',
    newBoardingPoint: '',
    reason: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.newRoute || !form.newBoardingPoint || !form.reason) return alert('Please fill all required fields')
    setLoading(true)
    try {
      await api.post('/student/transport/change', {
        academic_year: form.academicYear,
        route: form.route,
        boarding_point: form.boardingPoint,
        new_route: form.newRoute,
        new_boarding_point: form.newBoardingPoint,
        reason: form.reason
      })
      alert('Transport change request submitted successfully!')
      setForm({ ...form, newRoute: '', newBoardingPoint: '', reason: '' })
    } catch (err) {
      alert('Error submitting request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Transport Change Request">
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
            <label className="text-sm font-medium text-gray-700">Current Route</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={form.route} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Current Boarding Point</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={form.boardingPoint} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">New Route*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.newRoute} onChange={e => setForm({...form, newRoute: e.target.value})}>
              <option value="">Select New Route</option>
              <option value="Route 1 - Rajkot City">Route 1 - Rajkot City</option>
              <option value="Route 2 - Gondal">Route 2 - Gondal</option>
              <option value="Route 3 - Morbi">Route 3 - Morbi</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">New Boarding Point*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.newBoardingPoint} onChange={e => setForm({...form, newBoardingPoint: e.target.value})}>
              <option value="">Select New Boarding Point</option>
              <option value="BP1 - Main Gate">BP1 - Main Gate</option>
              <option value="BP2 - Circle">BP2 - Circle</option>
              <option value="BP3 - Square">BP3 - Square</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-medium text-gray-700">Reason for Change*</label>
            <textarea rows="3" className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} placeholder="Please explain why you need to change your route..."></textarea>
          </div>
        </div>

        <div className="flex justify-end">
          <button onClick={handleSubmit} disabled={loading} className="btn-primary">
            {loading ? 'Submitting...' : 'Submit Change Request'}
          </button>
        </div>
      </div>
    </StudentLayout>
  )
}
