import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

const CATEGORIES = ['Academic', 'Sports', 'Cultural', 'Technical', 'Social']

export default function AchievementPage() {
  const [view, setView] = useState('list')
  const [form, setForm] = useState({ title: '', category: '', date: '', description: '' })
  const [achievements, setAchievements] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchAchievements()
  }, [])

  const fetchAchievements = async () => {
    try {
      const r = await api.get('/student/achievements')
      setAchievements(r.data)
    } catch (err) {
      console.error(err)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title || !form.category || !form.date) return alert('Please fill required fields')
    setLoading(true)
    try {
      await api.post('/student/achievements', form)
      alert('Achievement submitted successfully! Pending admin approval.')
      setForm({ title: '', category: '', date: '', description: '' })
      setView('list')
      fetchAchievements()
    } catch (err) {
      alert('Error submitting achievement')
    } finally {
      setLoading(false)
    }
  }

  const CATEGORY_COLORS = {
    'Academic': 'bg-blue-100 text-blue-700',
    'Sports': 'bg-green-100 text-green-700',
    'Cultural': 'bg-red-100 text-red-700',
    'Technical': 'bg-red-100 text-red-800',
    'Social': 'bg-orange-100 text-orange-700',
  }

  return (
    <StudentLayout title="Achievement">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('list')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'list' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            🏆 My Achievements
          </button>
          <button onClick={() => setView('add')}
            className={`px-4 py-1.5 text-xs rounded-full font-medium transition ${view === 'add' ? 'bg-red-700 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            ➕ Add Achievement
          </button>
        </div>

        {view === 'add' ? (
          <form onSubmit={handleSubmit} className="animate-pulse-once">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-gray-700 mb-1 block">Achievement Title*</label>
                <input required value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                  placeholder="e.g. Won 1st place in State Level Coding Competition"
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Category*</label>
                <select required value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                  <option value="">Select Category</option>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-700 mb-1 block">Achievement Date*</label>
                <input required type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-gray-700 mb-1 block">Description</label>
                <textarea rows="3" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  placeholder="Describe your achievement..."
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button type="button" onClick={() => setView('list')} className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting...' : 'Submit Achievement'}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {achievements.length > 0 ? achievements.map((a) => (
              <div key={a.id} className="border border-gray-100 rounded-xl p-4 flex items-start gap-4 hover:border-red-200 transition bg-white shadow-sm">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center text-2xl flex-shrink-0">🏆</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <h4 className="text-sm font-semibold text-gray-800">{a.title}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${CATEGORY_COLORS[a.category] || 'bg-gray-100 text-gray-600'}`}>{a.category}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 mb-2 uppercase tracking-wider">{new Date(a.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{a.description || 'No description provided.'}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase self-start ${a.status === 'Approved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {a.status}
                </span>
              </div>
            )) : (
              <div className="text-center py-12 text-gray-400">
                <div className="text-4xl mb-2">🏅</div>
                <p className="text-sm">No achievements added yet. Click "Add Achievement" to share your success!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
