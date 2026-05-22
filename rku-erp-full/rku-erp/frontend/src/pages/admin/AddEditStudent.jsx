import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

const initialForm = {
  name: '', username: '', password: '',
  enrollment_no: '', admission_no: '', father_name: '', mother_name: '',
  gender: 'Male', dob: '', email: '', mobile: '', father_mobile: '',
  aadhar: '', blood_group: '', category: '', course: 'BCA',
  department: 'Computer Science', semester: 'Sem-I',
  division: 'A', batch: '', roll_no: '', admission_year: '',
  admission_type: 'RGU ADMISSION', apaar_id: '',
  address1: '', address2: '', city: '', state: 'GUJARAT',
  country: 'INDIA', pin_code: ''
}


const F = ({ label, fkey, type = 'text', required = false, options, form, set }) => (
  <div>
    <label className="block text-xs text-gray-600 mb-1">{label}{required && <span className="text-red-500">*</span>}</label>
    {options ? (
      <select value={form[fkey]} onChange={e => set(fkey, e.target.value)} className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-700">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    ) : (
      <input type={type} value={form[fkey]} onChange={e => set(fkey, e.target.value)} required={required}
        className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-700" />
    )}
  </div>
)

export default function AddEditStudent() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [photoFile, setPhotoFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const isEdit = !!id

  useEffect(() => {
    if (isEdit) {
      setLoading(true)
      api.get(`/admin/students/${id}`)
        .then(r => setForm({ ...initialForm, ...r.data, password: '' }))
        .catch(console.error)
        .finally(() => setLoading(false))
    }
  }, [id])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    
    const formData = new FormData()
    Object.keys(form).forEach(key => {
      formData.append(key, form[key])
    })
    if (photoFile) {
      formData.append('photo', photoFile)
    }

    try {
      if (isEdit) {
        await api.put(`/admin/students/${id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        alert('Student updated successfully!')
      } else {
        await api.post('/admin/students', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        alert('Student added successfully!')
      }
      navigate('/admin/students')
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving student')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <AdminLayout title={isEdit ? 'Edit Student' : 'Add Student'}><div className="text-center py-10">Loading...</div></AdminLayout>



  return (
    <AdminLayout title={isEdit ? 'Edit Student' : 'Add New Student'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Login Credentials */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">🔐 Login Credentials</h3>
          <div className="grid grid-cols-3 gap-4">
            <F form={form} set={set} label="Username" fkey="username" required />
            <F form={form} set={set} label={isEdit ? 'Password (leave blank to keep)' : 'Password'} fkey="password" type="password" required={!isEdit} />
          </div>
        </div>

        {/* Personal Details */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">👤 Personal Details</h3>
          <div className="grid grid-cols-4 gap-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Student Photo</label>
              
              {isEdit && form.photo_url && !photoFile && (
                <div className="mb-2">
                  <img src={`http://localhost:5000${form.photo_url}`} alt="Current Profile" className="w-16 h-16 object-cover rounded shadow-sm border border-gray-200" />
                  <p className="text-[10px] text-green-600 mt-1 font-semibold">Current Photo</p>
                </div>
              )}
              
              <input type="file" accept="image/*" onChange={e => setPhotoFile(e.target.files[0])} className="w-full border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none" />
              <p className="text-[10px] text-gray-400 mt-1">Leave empty to keep existing photo.</p>
            </div>
            <F form={form} set={set} label="Full Name" fkey="name" required />
            <F form={form} set={set} label="Father Name" fkey="father_name" />
            <F form={form} set={set} label="Mother Name" fkey="mother_name" />
            <F form={form} set={set} label="Gender" fkey="gender" options={['Male','Female','Other']} />
            <F form={form} set={set} label="Date of Birth" fkey="dob" type="date" />
            <F form={form} set={set} label="Blood Group" fkey="blood_group" options={['NA','A+','A-','B+','B-','AB+','AB-','O+','O-']} />
            <F form={form} set={set} label="Aadhar No." fkey="aadhar" />
            <F form={form} set={set} label="Category" fkey="category" options={['GEN','OBC','SC','ST','EWS']} />
            <F form={form} set={set} label="Email" fkey="email" type="email" />
            <F form={form} set={set} label="Mobile" fkey="mobile" />
          </div>
        </div>

        {/* Academic Details */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">🎓 Academic Details</h3>
          <div className="grid grid-cols-4 gap-4">
            <F form={form} set={set} label="Enrollment No." fkey="enrollment_no" required />
            <F form={form} set={set} label="Admission No." fkey="admission_no" />
            <F form={form} set={set} label="Roll No." fkey="roll_no" />
            <F form={form} set={set} label="Batch" fkey="batch" />
            <F form={form} set={set} label="Course" fkey="course" options={['BCA','MCA','B.Tech','M.Tech','BBA','MBA','B.Sc','M.Sc']} />
            <F form={form} set={set} label="Department" fkey="department" options={['Computer Science','Information Technology','Mechanical','Civil','Electrical','Electronics','Commerce','Science']} />
            <F form={form} set={set} label="Semester" fkey="semester" options={['Sem-I','Sem-II','Sem-III','Sem-IV','Sem-V','Sem-VI','Sem-VII','Sem-VIII']} />
            <F form={form} set={set} label="Division" fkey="division" options={['A','B','C','D','E']} />
            <F form={form} set={set} label="Admission Year" fkey="admission_year" />
            <F form={form} set={set} label="Admission Type" fkey="admission_type" options={['RGU ADMISSION','DIRECT ADMISSION','LATERAL ENTRY']} />
            <F form={form} set={set} label="APAAR ID / ABC ID" fkey="apaar_id" />
            <F form={form} set={set} label="Father Mobile" fkey="father_mobile" />
          </div>
        </div>

        {/* Contact Details */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">📍 Contact Details</h3>
          <div className="grid grid-cols-4 gap-4">
            <F form={form} set={set} label="Address Line 1" fkey="address1" />
            <F form={form} set={set} label="Address Line 2" fkey="address2" />
            <F form={form} set={set} label="City" fkey="city" />
            <F form={form} set={set} label="State" fkey="state" />
            <F form={form} set={set} label="Country" fkey="country" />
            <F form={form} set={set} label="Pin Code" fkey="pin_code" />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <button type="button" onClick={() => navigate('/admin/students')} className="px-6 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
          <button type="submit" disabled={saving} className="btn-primary px-8 py-2">{saving ? 'Saving...' : (isEdit ? 'Update Student' : 'Add Student')}</button>
        </div>
      </form>
    </AdminLayout>
  )
}
