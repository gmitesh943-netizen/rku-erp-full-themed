import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminFees() {
  const [students, setStudents] = useState([])
  const [selected, setSelected] = useState('')
  const [form, setForm] = useState({ paid_amount: '', pay_type: 'CASH', account_head: 'TUITION FEE', pay_date: new Date().toISOString().split('T')[0], receipt_no: '', status: 'Success' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [feeList, setFeeList] = useState([])

  useEffect(() => {
    api.get('/admin/students').then(r => setStudents(r.data)).catch(console.error)
  }, [])

  const loadFees = (studentId) => {
    if (!studentId) return
    api.get(`/admin/fees/${studentId}`).then(r => setFeeList(r.data)).catch(() => setFeeList([]))
  }

  const handleStudentChange = (e) => {
    setSelected(e.target.value)
    loadFees(e.target.value)
  }

  const handleSave = async () => {
    if (!selected) { alert('Please select a student'); return }
    if (!form.paid_amount) { alert('Please enter amount'); return }
    setSaving(true)
    try {
      await api.post('/admin/fees', { student_id: selected, ...form })
      setSaved(true)
      loadFees(selected)
      setForm({ paid_amount: '', pay_type: 'CASH', account_head: 'TUITION FEE', pay_date: new Date().toISOString().split('T')[0], receipt_no: '', status: 'Success' })
      setTimeout(() => setSaved(false), 3000)
    } catch (e) {
      alert('Error saving fee record')
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout title="Manage Fees">
      <div className="space-y-4">
        {/* Add Fee */}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <h3 className="font-semibold text-gray-700 mb-4 text-sm border-b pb-2">Add Fee Payment</h3>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs text-gray-600 mb-1">Student*</label>
              <select value={selected} onChange={handleStudentChange}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                <option value="">Select Student</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.enrollment_no})</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Account Head*</label>
              <select value={form.account_head} onChange={e => setForm({ ...form, account_head: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                {['TUITION FEE','UNIVERSITY & EXAM FEE','HOSTEL FEE','TRANSPORT FEE','LIBRARY FEE','OTHER'].map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Paid Amount*</label>
              <input type="number" value={form.paid_amount} onChange={e => setForm({ ...form, paid_amount: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Pay Type</label>
              <select value={form.pay_type} onChange={e => setForm({ ...form, pay_type: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none">
                {['CASH','ONLINE','CHEQUE','DD'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Pay Date</label>
              <input type="date" value={form.pay_date} onChange={e => setForm({ ...form, pay_date: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Receipt No.</label>
              <input type="text" value={form.receipt_no} onChange={e => setForm({ ...form, receipt_no: e.target.value })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none" placeholder="e.g. 24671" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={handleSave} disabled={saving} className="btn-primary px-8 py-2">
              {saving ? 'Saving...' : 'Add Payment'}
            </button>
            {saved && <span className="text-green-600 text-sm font-medium">✓ Fee record added!</span>}
          </div>
        </div>

        {/* Fee History */}
        {selected && (
          <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-semibold text-gray-700 mb-3 text-sm border-b pb-2">Fee Payment History</h3>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="table-header">
                  {['Sr.','Amount','Pay Type','Account Head','Pay Date','Receipt No.','Status'].map(h => (
                    <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {feeList.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-6 text-gray-400">No fee records found</td></tr>
                ) : feeList.map((f, i) => (
                  <tr key={f.id} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                    <td className="px-3 py-2 border border-gray-200 font-medium">{parseFloat(f.paid_amount).toFixed(2)}</td>
                    <td className="px-3 py-2 border border-gray-200">{f.pay_type}</td>
                    <td className="px-3 py-2 border border-gray-200">{f.account_head}</td>
                    <td className="px-3 py-2 border border-gray-200">{f.pay_date ? new Date(f.pay_date).toLocaleDateString('en-GB') : '-'}</td>
                    <td className="px-3 py-2 border border-gray-200">{f.receipt_no}</td>
                    <td className="px-3 py-2 border border-gray-200"><span className="status-success">{f.status}</span></td>
                  </tr>
                ))}
                {feeList.length > 0 && (
                  <tr className="font-semibold bg-gray-50">
                    <td className="px-3 py-2 border border-gray-200">Total</td>
                    <td className="px-3 py-2 border border-gray-200">{feeList.reduce((s, f) => s + parseFloat(f.paid_amount || 0), 0).toFixed(2)}</td>
                    <td colSpan={5} className="border border-gray-200"></td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
