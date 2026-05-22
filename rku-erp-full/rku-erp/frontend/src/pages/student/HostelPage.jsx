import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import useAuthStore from '../../store/authStore'
import api from '../../api'

export default function HostelPage() {
  const { user } = useAuthStore()
  const [form, setForm] = useState({
    academicYear: '2024-2025',
    hostelType: '',
    roomPreference: '',
  })
  const [profile, setProfile] = useState(null)
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchProfile()
    fetchRequests()
  }, [])

  const fetchProfile = async () => {
    try {
      const r = await api.get('/student/profile')
      setProfile(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const fetchRequests = async () => {
    try {
      const r = await api.get('/student/hostel-requests')
      setRequests(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.hostelType || !form.roomPreference) return alert('Please fill all required fields')
    setLoading(true)
    try {
      await api.post('/student/hostel', {
        academic_year: form.academicYear,
        hostel_type: form.hostelType,
        room_preference: form.roomPreference
      })
      alert('Hostel request submitted successfully!')
      setForm({ ...form, hostelType: '', roomPreference: '' })
      fetchRequests()
    } catch (err) {
      alert('Error submitting request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Hostel Request">
      <div className="bg-white rounded-lg shadow-sm p-6 card-hover">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-sm font-medium text-gray-700">Enrollment Number</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 font-bold text-red-700 focus:outline-none" value={profile?.enrollment_no || 'Loading...'} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Student Name</label>
            <input className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 bg-gray-50 font-bold text-gray-700 focus:outline-none" value={profile?.name || 'Loading...'} readOnly />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Academic Year*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.academicYear} onChange={e => setForm({...form, academicYear: e.target.value})}>
              <option value="2024-2025">2024-2025</option>
              <option value="2025-2026">2025-2026</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Hostel Type*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.hostelType} onChange={e => setForm({...form, hostelType: e.target.value})}>
              <option value="">Select Hostel Type</option>
              <option value="Boys Hostel">Boys Hostel</option>
              <option value="Girls Hostel">Girls Hostel</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700">Room Preference*</label>
            <select className="w-full border border-gray-300 rounded px-3 py-2 text-sm mt-1 focus:ring-1 focus:ring-red-700 focus:outline-none" value={form.roomPreference} onChange={e => setForm({...form, roomPreference: e.target.value})}>
              <option value="">Select Preference</option>
              <option value="Non-AC Non-Attached">Non-AC Non-Attached</option>
              <option value="Non-AC Attached">Non-AC Attached</option>
              <option value="AC Attached">AC Attached</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end mb-6">
          <button onClick={handleSubmit} disabled={loading} className="btn-primary">
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Previous Hostel Requests</h3>
          <div className="table-responsive">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="table-header">
                  <th className="border border-red-700 px-4 py-2 text-left">Sr. No.</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Academic Year</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Hostel Type</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Preference</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {requests.length > 0 ? requests.map((r, i) => (
                  <tr key={r.id} className="table-row-hover">
                    <td className="border border-gray-200 px-4 py-2">{i + 1}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.academic_year}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.hostel_type}</td>
                    <td className="border border-gray-200 px-4 py-2">{r.room_preference}</td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className={r.status === 'Approved' ? 'status-success' : 'text-orange-500 font-medium'}>{r.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="border border-gray-200 px-4 py-4 text-center text-gray-400 italic">
                      No hostel requests found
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
