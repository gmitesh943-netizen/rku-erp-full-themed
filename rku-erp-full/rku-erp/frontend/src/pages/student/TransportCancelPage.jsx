import { useState } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import useAuthStore from '../../store/authStore'
import api from '../../api'

export default function TransportCancelPage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    academicYear: '2024-2025',
    route: 'Route 1 - Rajkot City',
    boardingPoint: 'BP1 - Main Gate',
    reason: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.reason) return alert('Please provide a reason for cancellation')
    setLoading(true)
    try {
      await api.post('/student/transport/cancel', {
        academic_year: form.academicYear,
        route: form.route,
        boarding_point: form.boardingPoint,
        reason: form.reason
      })
      alert('Transport cancellation request submitted successfully!')
      setForm({ ...form, reason: '' })
    } catch (err) {
      alert('Error submitting request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Transport Cancellation Request">
      <div className="bg-white rounded-lg shadow-sm p-6 card-hover max-w-2xl mx-auto">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-gray-700">Enrollment Number</label>
              <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={user?.enrollment_no || '-'} readOnly />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Student Name</label>
              <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 focus:outline-none" value={user?.name || '-'} readOnly />
            </div>
          </div>

          <div className="p-4 bg-red-50 rounded-lg border border-red-100">
            <h4 className="text-sm font-semibold text-red-700 mb-2">Current Subscription Details</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-gray-500">Route</p>
                <p className="font-medium text-gray-800">{form.route}</p>
              </div>
              <div>
                <p className="text-gray-500">Boarding Point</p>
                <p className="font-medium text-gray-800">{form.boardingPoint}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700">Reason for Cancellation*</label>
            <textarea rows="4" className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} placeholder="Please explain why you want to cancel transport..."></textarea>
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={handleSubmit} disabled={loading} className="bg-red-600 text-white px-6 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition shadow-md">
              {loading ? 'Submitting...' : 'Submit Cancellation'}
            </button>
          </div>
        </div>
      </div>
    </StudentLayout>
  )
}
