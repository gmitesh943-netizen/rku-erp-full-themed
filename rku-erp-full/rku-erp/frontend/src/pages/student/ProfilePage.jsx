import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Change Password Modal State
  const [showPwdModal, setShowPwdModal] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [pwdLoading, setPwdLoading] = useState(false)
  const [pwdError, setPwdError] = useState('')
  const [pwdSuccess, setPwdSuccess] = useState('')

  useEffect(() => {
    api.get('/student/profile')
      .then(r => setProfile(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setPwdLoading(true)
    setPwdError('')
    setPwdSuccess('')
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword })
      setPwdSuccess('Password changed successfully!')
      setCurrentPassword('')
      setNewPassword('')
      setTimeout(() => setShowPwdModal(false), 2000)
    } catch (err) {
      setPwdError(err.response?.data?.message || 'Error changing password')
    } finally {
      setPwdLoading(false)
    }
  }

  if (loading) return <StudentLayout title="Profile"><div className="text-center py-10">Loading...</div></StudentLayout>

  const p = profile || {}

  const Field = ({ label, value }) => (
    <div className="py-1.5">
      <span className="text-xs text-gray-500 block">{label}</span>
      <span className="text-sm text-blue-600">{value || '-'}</span>
    </div>
  )

  const SectionHeader = ({ icon, title }) => (
    <div className="flex items-center gap-2 mb-3 pb-1 border-b">
      <span className="text-red-700">{icon}</span>
      <h3 className="font-semibold text-gray-700">{title}</h3>
    </div>
  )

  return (
    <StudentLayout title="Profile">
      <div className="flex gap-4">
        {/* Left: Photo */}
        <div className="w-40 flex-shrink-0">
          <div className="bg-white rounded-lg p-4 shadow-sm text-center">
            <div className="w-20 h-20 rounded-full bg-gray-200 mx-auto mb-2 overflow-hidden flex items-center justify-center">
              {p.photo_url ? (
                <img src={`http://localhost:5000${p.photo_url}`} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl text-gray-400"><i className="fa-solid fa-user"></i></span>
              )}
            </div>
            <p className="font-semibold text-sm text-gray-700">{p.name}</p>
            <p className="text-xs text-gray-400">{p.enrollment_no}</p>
            <button 
              onClick={() => setShowPwdModal(true)}
              className="mt-3 w-full text-xs bg-red-700 text-white py-1.5 rounded hover:bg-red-800"
            >
              Change Password
            </button>
          </div>
        </div>

        {/* Right: Details */}
        <div className="flex-1 space-y-4">
          {/* Personal Details */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <SectionHeader icon={<i className="fa-solid fa-user"></i>} title="Personal Details" />
            <div className="grid grid-cols-4 gap-2">
              <Field label="Full Name" value={p.name} />
              <Field label="As Per Marksheet Name" value={p.name} />
              <Field label="Father Name" value={p.father_name} />
              <Field label="Mother Name" value={p.mother_name} />
              <Field label="Gender" value={p.gender} />
              <Field label="Date of Birth" value={p.dob} />
              <Field label="Aadhar Card Number" value={p.aadhar} />
              <Field label="Blood Group" value={p.blood_group || 'NA'} />
              <Field label="Name As Per Aadhar Card" value={p.name} />
              <Field label="" value="" />
              <Field label="Email" value={p.email} />
              <Field label="Mobile Number" value={p.mobile} />
              <Field label="Category" value={p.category} />
            </div>
          </div>

          {/* Academic Details */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <SectionHeader icon={<i className="fa-solid fa-graduation-cap"></i>} title="Academic Details" />
            <div className="grid grid-cols-4 gap-2">
              <Field label="School" value="FACULTY OF TECHNOLOGY" />
              <Field label="Department" value={p.department} />
              <Field label="Program" value={p.program} />
              <Field label="Semester/Year" value={p.semester} />
              <Field label="Division" value={p.division} />
              <Field label="Roll No." value={p.roll_no} />
              <Field label="Admission No." value={p.admission_no} />
              <Field label="Enrollment No." value={p.enrollment_no} />
              <Field label="Admission Year" value={p.admission_year} />
              <Field label="Admission type" value={p.admission_type} />
              <Field label="Internet Username" value={p.username} />
              <Field label="APAAR ID / ABC ID" value={p.apaar_id} />
            </div>
          </div>

          {/* Contact Details */}
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <SectionHeader icon={<i className="fa-solid fa-phone"></i>} title="Contact Details" />
            <div className="grid grid-cols-4 gap-2">
              <Field label="Address Line 1" value={p.address1} />
              <Field label="Address Line 2" value={p.address2} />
              <Field label="Father Mobile No." value={p.father_mobile} />
              <Field label="City" value={p.city} />
              <Field label="State" value={p.state} />
              <Field label="Country" value={p.country} />
              <Field label="Pin Code" value={p.pin_code} />
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      {showPwdModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 relative">
            <button onClick={() => setShowPwdModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">✕</button>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Change Password</h3>
            
            {pwdError && <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{pwdError}</div>}
            {pwdSuccess && <div className="mb-3 p-2 bg-green-50 text-green-600 text-sm rounded">{pwdSuccess}</div>}
            
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                <input 
                  type="password" 
                  value={currentPassword}
                  onChange={e => setCurrentPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                <input 
                  type="password" 
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-700"
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={pwdLoading}
                className="w-full bg-red-700 text-white py-2 rounded-lg text-sm font-medium hover:bg-red-800 disabled:opacity-50"
              >
                {pwdLoading ? 'Saving...' : 'Save New Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </StudentLayout>
  )
}
