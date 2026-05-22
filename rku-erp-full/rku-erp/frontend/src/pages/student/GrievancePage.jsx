import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

const CATEGORIES = ['Academic', 'Infrastructure', 'Faculty', 'Hostel', 'Transport', 'Other']
const PRIORITIES = ['Low', 'Medium', 'High']

export default function GrievancePage() {
  const [view, setView] = useState('list')
  const [form, setForm] = useState({ subject: '', category: 'Academic', priority: 'Medium', description: '' })
  const [grievances, setGrievances] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchGrievances()
  }, [])

  const fetchGrievances = async () => {
    try {
      const r = await api.get('/student/grievances')
      setGrievances(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.subject || !form.description) return alert('Please fill all required fields')
    setLoading(true)
    try {
      await api.post('/student/grievance', form)
      alert('Grievance submitted successfully!')
      setForm({ subject: '', category: 'Academic', priority: 'Medium', description: '' })
      setView('list')
      fetchGrievances()
    } catch (err) {
      alert('Error submitting grievance')
    } finally {
      setLoading(false)
    }
  }

  return (
    <StudentLayout title="Lodge Grievance">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('list')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'list' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            📁 My Grievances
          </button>
          <button onClick={() => setView('add')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'add' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            ➕ Lodge New
          </button>
        </div>

        {view === 'add' ? (
          <form onSubmit={handleSubmit} className="animate-pulse-once">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-gray-700 mb-1 block">Subject*</label>
                <input required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})}
                  placeholder="Summarize your issue"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Category*</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Priority*</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  {PRIORITIES.map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-gray-700 mb-1 block">Description*</label>
                <textarea required rows="5" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Explain your grievance in detail..."
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setView('list')} className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting...' : 'Submit Grievance'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {grievances.length > 0 ? grievances.map((g) => (
              <div key={g.id} className="border border-gray-100 rounded-xl p-4 hover:border-red-200 transition bg-white shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-800 mb-1">{g.subject}</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full font-bold text-gray-500 uppercase">{g.category}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        g.priority === 'High' ? 'bg-red-100 text-red-700' : 
                        g.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                      }`}>{g.priority} Priority</span>
                    </div>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    g.status === 'Open' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>{g.status}</span>
                </div>
                <p className="text-sm text-gray-600 mb-3 leading-relaxed">{g.description}</p>
                {g.admin_reply && (
                  <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-100">
                    <p className="text-[10px] font-bold text-red-800 uppercase mb-1">Admin Response:</p>
                    <p className="text-sm text-gray-700 italic">"{g.admin_reply}"</p>
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-3 text-right">Lodge Date: {new Date(g.created_at).toLocaleDateString('en-GB')}</p>
              </div>
            )) : (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-2">📩</div>
                <p className="text-sm">No grievances lodged yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
