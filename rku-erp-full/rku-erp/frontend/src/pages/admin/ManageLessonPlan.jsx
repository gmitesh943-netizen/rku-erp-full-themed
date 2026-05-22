import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageLessonPlan() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ course: 'BCA', semester: 'Sem-IV', subject: '', unit_no: 1, topic: '', status: 'Planned' })

  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    try {
      const r = await api.get('/admin/lesson-plan')
      setPlans(r.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject || !form.topic) return
    try {
      await api.post('/admin/lesson-plan', form)
      setForm({ ...form, topic: '' })
      fetchPlans()
    } catch (err) {
      alert('Error adding lesson plan')
    }
  }

  return (
    <AdminLayout title="Manage Lesson Plans">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4 card-hover">
          <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Lesson Plan List</h3>
          <div className="table-responsive">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="table-header">
                  <th className="border border-red-700 px-4 py-2 text-left">Course/Sem</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Subject</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Unit</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Topic</th>
                  <th className="border border-red-700 px-4 py-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="text-center py-8">Loading...</td></tr>
                ) : plans.length > 0 ? plans.map((p) => (
                  <tr key={p.id} className="table-row-hover">
                    <td className="border border-gray-200 px-4 py-2 font-medium">{p.course} / {p.semester}</td>
                    <td className="border border-gray-200 px-4 py-2 font-bold text-red-800">{p.subject}</td>
                    <td className="border border-gray-200 px-4 py-2 text-center">{p.unit_no}</td>
                    <td className="border border-gray-200 px-4 py-2">{p.topic}</td>
                    <td className="border border-gray-200 px-4 py-2">
                      <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                        p.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                      }`}>{p.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} className="text-center py-8 text-gray-400 italic">No lesson plans found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 card-hover h-fit">
          <h3 className="text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Add New Topic</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Subject*</label>
              <input required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                placeholder="e.g. Advanced Java" className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Semester*</label>
                <select value={form.semester} onChange={e => setForm({...form, semester: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  <option>Sem-I</option><option>Sem-II</option><option>Sem-III</option><option>Sem-IV</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Unit No*</label>
                <input type="number" required value={form.unit_no} onChange={e => setForm({...form, unit_no: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div>
              <label className="text-[10px] font-bold text-gray-500 uppercase block mb-1">Topic Name*</label>
              <textarea required value={form.topic} onChange={e => setForm({...form, topic: e.target.value})}
                placeholder="Enter topic details..." className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" rows="3" />
            </div>
            <button type="submit" className="w-full btn-primary py-2 text-xs font-bold uppercase tracking-widest shadow-md">
              Add to Plan
            </button>
          </form>
        </div>
      </div>
    </AdminLayout>
  )
}
