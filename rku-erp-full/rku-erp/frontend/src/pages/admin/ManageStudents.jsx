import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const navigate = useNavigate()

  const load = () => {
    setLoading(true)
    api.get('/admin/students')
      .then(r => setStudents(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this student?')) return
    try {
      await api.delete(`/admin/students/${id}`)
      load()
    } catch (e) {
      alert('Error deleting student')
    }
  }

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.enrollment_no?.toLowerCase().includes(search.toLowerCase()) ||
    s.course?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminLayout title="Manage Students">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex justify-between mb-4">
          <input
            type="text" value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, enrollment, course..."
            className="border border-gray-300 rounded px-3 py-2 text-sm w-72 focus:outline-none focus:ring-1 focus:ring-red-700"
          />
          <button
            onClick={() => navigate('/admin/students/add')}
            className="btn-primary px-5"
          >+ Add Student</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                {['Sr.','Enrollment No.','Name','Course','Semester','Division','Mobile','Action'].map(h => (
                  <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-8 text-gray-500">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-8 text-gray-400">No students found</td></tr>
              ) : filtered.map((s, i) => (
                <tr key={s.id} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                  <td className="px-3 py-2 border border-gray-200 font-medium text-blue-600">{s.enrollment_no}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.name}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.course}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.semester}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.division}</td>
                  <td className="px-3 py-2 border border-gray-200">{s.mobile}</td>
                  <td className="px-3 py-2 border border-gray-200">
                    <div className="flex gap-1">
                      <button
                        onClick={() => navigate(`/admin/students/edit/${s.id}`)}
                        className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                      >Edit</button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                      >Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
