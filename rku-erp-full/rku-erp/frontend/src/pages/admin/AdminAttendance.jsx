import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminAttendance() {
  const [students, setStudents] = useState([])
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [subject, setSubject] = useState('')
  const [attendance, setAttendance] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [selected, setSelected] = useState([])

  useEffect(() => {
    api.get('/admin/students')
      .then(r => {
        setStudents(r.data)
        const init = {}
        r.data.forEach(s => { init[s.id] = 'P' })
        setAttendance(init)
      })
      .catch(console.error)
  }, [])

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  }

  const toggleAllSelection = (checked) => {
    setSelected(checked ? students.map(s => s.id) : [])
  }

  const bulkMark = (status) => {
    if (selected.length === 0) { alert('Please select at least one student'); return }
    const updated = { ...attendance }
    selected.forEach(id => { updated[id] = status })
    setAttendance(updated)
    // Optional: clear selection after marking
    // setSelected([])
  }

  const handleSave = async () => {
    if (!subject) { alert('Please select a subject'); return }
    setSaving(true)
    try {
      await api.post('/admin/attendance', {
        date,
        subject,
        records: Object.entries(attendance).map(([student_id, status]) => ({ student_id: parseInt(student_id), status }))
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      alert('Error saving attendance')
    } finally {
      setSaving(false)
    }
  }

  const statusColors = { P: 'bg-green-100 border-green-400 text-green-700', A: 'bg-red-100 border-red-400 text-red-700', H: 'bg-yellow-100 border-yellow-400 text-yellow-700', S: 'bg-orange-100 border-orange-400 text-orange-700' }
  const statusLabels = { P: 'Present', A: 'Absent', H: 'Holiday', S: 'Suspended' }

  return (
    <AdminLayout title="Update Attendance">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1 tracking-wider">Date*</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-700" />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1 tracking-wider">Subject*</label>
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-700"
            >
              <option value="">Select Subject</option>
              <option value="Advanced Java">Advanced Java</option>
              <option value="Operating Systems">Operating Systems</option>
              <option value="WAD C#">WAD C#</option>
              <option value="Web Development Framework">Web Development Framework</option>
              <option value="English">English</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Data Structures">Data Structures</option>
              <option value="Project Work">Project Work</option>
            </select>
          </div>
        </div>



        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse mb-6">
            <thead>
              <tr className="table-header">
                <th className="px-3 py-3 text-left border border-red-700 w-10">
                  <input
                    type="checkbox"
                    checked={selected.length === students.length && students.length > 0}
                    onChange={(e) => toggleAllSelection(e.target.checked)}
                    className="w-4 h-4 accent-red-700 cursor-pointer"
                  />
                </th>
                <th className="px-3 py-3 text-left border border-red-700 w-14">Sr.</th>
                <th className="px-3 py-3 text-left border border-red-700">Enrollment No.</th>
                <th className="px-3 py-3 text-left border border-red-700">Name</th>
                <th className="px-3 py-3 text-left border border-red-700 w-24">Division</th>
                <th className="px-3 py-3 border border-red-700 bg-[#b22222]">
                  <div className="flex flex-col items-center gap-1.5">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/80">Mark Selected</span>
                    <div className="flex justify-center mt-1">
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            bulkMark(e.target.value);
                            e.target.value = ""; // Reset after selection
                          }
                        }}
                        className="bg-white border-0 rounded px-2 py-1 text-[10px] font-bold text-gray-700 focus:outline-none cursor-pointer shadow-sm w-32"
                      >
                        <option value="">Select Action</option>
                        <option value="P"> Present</option>
                        <option value="A"> Absent</option>
                        <option value="H"> Holiday</option>
                        <option value="S">Suspended</option>
                      </select>
                    </div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.id} className={`${i % 2 === 0 ? '' : 'bg-gray-50'} ${selected.includes(s.id) ? 'bg-red-50/30' : ''} transition-colors hover:bg-red-50/20`}>
                  <td className="px-3 py-2 border border-gray-200 text-center">
                    <input
                      type="checkbox"
                      checked={selected.includes(s.id)}
                      onChange={() => toggleSelect(s.id)}
                      className="w-4 h-4 accent-red-700 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                  <td className="px-3 py-2 border border-gray-200 text-blue-600 font-bold">{s.enrollment_no}</td>
                  <td className="px-3 py-2 border border-gray-200 font-semibold text-gray-700">{s.name}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.division}</td>
                  <td className="px-3 py-2 border border-gray-200">
                    <div className="flex gap-1 justify-center">
                      {['P', 'A', 'H', 'S'].map(st => (
                        <button
                          key={st}
                          onClick={(e) => {
                            e.stopPropagation();
                            setAttendance(a => ({ ...a, [s.id]: st }));
                          }}
                          className={`w-8 h-7 rounded border text-[10px] font-bold transition-all shadow-sm ${attendance[s.id] === st ? statusColors[st] + ' ring-2 ring-offset-1' : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'}`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-red-700 hover:bg-red-800 text-white px-10 py-3 rounded-lg text-sm font-black uppercase tracking-widest shadow-lg shadow-red-100 transition-all active:scale-95 disabled:bg-gray-300 disabled:shadow-none"
          >
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
          {saved && <span className="text-green-600 text-sm font-bold flex items-center gap-1"><i className="fa-solid fa-circle-check"></i> Attendance saved successfully!</span>}
        </div>
      </div>
    </AdminLayout>
  )
}
