import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminHolidays() {
  const [holidays, setHolidays] = useState([])
  const [form, setForm] = useState({ name: '', from_date: '', to_date: '', description: '' })
  const [saving, setSaving] = useState(false)
  const [editId, setEditId] = useState(null)

  const load = () => api.get('/admin/holidays').then(r => setHolidays(r.data)).catch(console.error)
  useEffect(() => { load() }, [])

  const handleSave = async () => {
    if (!form.name || !form.from_date) { alert('Name and From Date required'); return }
    setSaving(true)
    try {
      if (editId) {
        await api.put(`/admin/holidays/${editId}`, form)
      } else {
        await api.post('/admin/holidays', form)
      }
      setForm({ name: '', from_date: '', to_date: '', description: '' })
      setEditId(null)
      load()
    } catch (e) { alert('Error saving') }
    finally { setSaving(false) }
  }

  const handleEdit = (h) => {
    setEditId(h.id)
    setForm({ name: h.name, from_date: h.from_date?.split('T')[0] || '', to_date: h.to_date?.split('T')[0] || '', description: h.description || '' })
    window.scrollTo(0, 0)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this holiday?')) return
    await api.delete(`/admin/holidays/${id}`)
    load()
  }

  return (
    <AdminLayout title="Manage Holidays">
      <div className="space-y-4">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">{editId ? 'Edit Holiday' : 'Add Holiday'}</h3>
          <div className="grid grid-cols-4 gap-4 mb-3">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Holiday Name*</label>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" placeholder="e.g. Diwali" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">From Date*</label>
              <input type="date" value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">To Date</label>
              <input type="date" value={form.to_date} onChange={e => setForm({ ...form, to_date: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Description</label>
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="btn-primary px-6 py-2">{saving ? 'Saving...' : (editId ? 'Update' : 'Add Holiday')}</button>
            {editId && <button onClick={() => { setEditId(null); setForm({ name: '', from_date: '', to_date: '', description: '' }) }} className="px-4 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50">Cancel</button>}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                {['Sr.','Holiday Name','From Date','To Date','Description','Action'].map(h => (
                  <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {holidays.map((h, i) => (
                <tr key={h.id} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                  <td className="px-3 py-2 border border-gray-200 font-medium">{h.name}</td>
                  <td className="px-3 py-2 border border-gray-200">{h.from_date ? new Date(h.from_date).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-3 py-2 border border-gray-200">{h.to_date ? new Date(h.to_date).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-3 py-2 border border-gray-200">{h.description}</td>
                  <td className="px-3 py-2 border border-gray-200">
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(h)} className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">Edit</button>
                      <button onClick={() => handleDelete(h.id)} className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600">Delete</button>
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
