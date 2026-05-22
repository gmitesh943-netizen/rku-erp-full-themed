import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminResults() {
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState('')
  const [semester, setSemester] = useState('Sem-IV')
  const [exam, setExam] = useState('CIE-1')
  const [subjects, setSubjects] = useState([{ code: '', name: '', obtained: '', total: '20' }])
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get('/admin/students').then(r => setStudents(r.data)).catch(console.error)
  }, [])

  const addSubject = () => setSubjects(s => [...s, { code: '', name: '', obtained: '', total: '20' }])
  const removeSubject = (i) => setSubjects(s => s.filter((_, idx) => idx !== i))
  const updateSubject = (i, k, v) => setSubjects(s => s.map((sub, idx) => idx === i ? { ...sub, [k]: v } : sub))

  const handleSave = async () => {
    if (!selected) { alert('Please select a student'); return }
    setSaving(true)
    try {
      await api.post('/admin/results', { student_id: selected, semester, exam, subjects })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      alert('Error saving results')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout title="Post Results">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Student*</label>
            <select value={selected} onChange={e => setSelected(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
              <option value="">Select Student</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.enrollment_no})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Semester*</label>
            <select value={semester} onChange={e => setSemester(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
              {['Sem-I','Sem-II','Sem-III','Sem-IV','Sem-V','Sem-VI'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Exam*</label>
            <select value={exam} onChange={e => setExam(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
              {['CIE-1','CIE-2','End Semester'].map(e => <option key={e}>{e}</option>)}
            </select>
          </div>
        </div>

        <h3 className="font-semibold text-gray-700 mb-3 text-sm">Subject Marks</h3>
        <table className="w-full text-sm border-collapse mb-3">
          <thead>
            <tr className="table-header">
              <th className="px-3 py-2 text-left border border-red-700">Course Code</th>
              <th className="px-3 py-2 text-left border border-red-700">Course Name</th>
              <th className="px-3 py-2 text-left border border-red-700">Obtained Marks</th>
              <th className="px-3 py-2 text-left border border-red-700">Total Marks</th>
              <th className="px-3 py-2 border border-red-700"></th>
            </tr>
          </thead>
          <tbody>
            {subjects.map((sub, i) => (
              <tr key={i}>
                <td className="border border-gray-200 p-1">
                  <input value={sub.code} onChange={e => updateSubject(i, 'code', e.target.value)}
                    className="w-full px-2 py-1 text-sm focus:outline-none" placeholder="BCA419" />
                </td>
                <td className="border border-gray-200 p-1">
                  <input value={sub.name} onChange={e => updateSubject(i, 'name', e.target.value)}
                    className="w-full px-2 py-1 text-sm focus:outline-none" placeholder="Course name" />
                </td>
                <td className="border border-gray-200 p-1">
                  <input type="number" min="0" max="100" value={sub.obtained} onChange={e => updateSubject(i, 'obtained', e.target.value)}
                    className="w-full px-2 py-1 text-sm focus:outline-none" />
                </td>
                <td className="border border-gray-200 p-1">
                  <input type="number" value={sub.total} onChange={e => updateSubject(i, 'total', e.target.value)}
                    className="w-full px-2 py-1 text-sm focus:outline-none" />
                </td>
                <td className="border border-gray-200 p-1 text-center">
                  <button onClick={() => removeSubject(i)} className="text-red-500 hover:text-red-700 text-lg">×</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={addSubject} className="text-sm text-red-700 hover:underline mb-4">+ Add Subject</button>

        <div className="flex items-center gap-4">
          <button onClick={handleSave} disabled={saving} className="btn-primary px-8 py-2">
            {saving ? 'Saving...' : 'Save Results'}
          </button>
          {saved && <span className="text-green-600 text-sm font-medium">✓ Results saved!</span>}
        </div>
      </div>
    </AdminLayout>
  )
}
