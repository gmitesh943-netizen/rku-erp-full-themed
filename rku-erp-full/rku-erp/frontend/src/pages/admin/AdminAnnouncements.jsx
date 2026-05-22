import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminAnnouncements() {
  const [list, setList] = useState([])
  const [form, setForm] = useState({ title: '', content: '', date: new Date().toISOString().split('T')[0] })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => api.get('/admin/announcements').then(r => setList(r.data)).catch(console.error)
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!form.title) { alert('Title required'); return }
    setSaving(true)
    try {
      if (editId) { await api.put(`/admin/announcements/${editId}`, form) }
      else { await api.post('/admin/announcements', form) }
      setForm({ title: '', content: '', date: new Date().toISOString().split('T')[0] })
      setEditId(null)
      load()
    } catch (e) { alert('Error saving') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return
    await api.delete(`/admin/announcements/${id}`)
    load()
  }

  return (
    <AdminLayout title="Manage Announcements">
      <div className="space-y-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">{editId ? 'Edit' : 'New'} Announcement</h3>
          <div className="grid grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Title*</label>
              <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" placeholder="Announcement title" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Date</label>
              <input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-gray-600 mb-1">Content</label>
              <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })}
                rows={3} className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none resize-none"
                placeholder="Announcement details..." />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary px-6 py-2">{saving ? 'Saving...' : (editId ? 'Update' : 'Post Announcement')}</button>
            {editId && <button onClick={() => { setEditId(null); setForm({ title: '', content: '', date: new Date().toISOString().split('T')[0] }) }} className="px-4 py-2 border border-gray-300 rounded text-sm">Cancel</button>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          {list.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">No announcements yet</p>
          ) : list.map((a, i) => (
            <div key={a.id} className={`border rounded-lg p-4 mb-3 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>
                    <h4 className="font-semibold text-gray-800 text-sm">{a.title}</h4>
                    <span className="text-xs text-gray-400">{a.date ? new Date(a.date).toLocaleDateString('en-GB') : ''}</span>
                  </div>
                  {a.content && <p className="text-xs text-gray-600 ml-4">{a.content}</p>}
                </div>
                <div className="flex gap-1 ml-3">
                  <button onClick={() => { setEditId(a.id); setForm({ title: a.title, content: a.content || '', date: a.date?.split('T')[0] || '' }); window.scrollTo(0,0) }}
                    className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">Edit</button>
                  <button onClick={() => handleDelete(a.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  )
}
