import React, { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function ManageExamForms() {
  const [forms, setForms] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/admin/exam-forms')
      .then(r => setForms(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = forms.filter(f => 
    f.student_name?.toLowerCase().includes(search.toLowerCase()) ||
    f.enrollment_no?.toLowerCase().includes(search.toLowerCase()) ||
    f.course?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminLayout title="Examination Forms History">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
        <div className="p-5 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/30">
          <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
            <span className="w-2 h-5 bg-red-700 rounded-full"></span>
            Exam Form Submission History
          </h3>
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Search by student name, enrollment..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all shadow-sm"
            />
            <span className="absolute left-3.5 top-3 text-gray-400">🔍</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase tracking-widest font-black text-[10px] border-b border-gray-100">
                <th className="px-6 py-4">Student Details</th>
                <th className="px-6 py-4">Semester & Session</th>
                <th className="px-6 py-4 text-center">Fee Paid</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4">Submission Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan={5} className="text-center py-20 text-gray-400 italic">Loading history...</td></tr>
              ) : filtered.length > 0 ? filtered.map((f) => (
                <tr key={f.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{f.student_name}</div>
                    <div className="text-gray-400 font-mono text-[10px] mt-0.5">{f.enrollment_no}</div>
                    <div className="text-red-700 font-bold text-[9px] uppercase mt-1 tracking-tighter">{f.course} | {f.department}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-700">{f.semester}</div>
                    <div className="text-gray-400 text-[10px]">{f.exam_session}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="font-black text-gray-900">₹{f.fee_amount}</div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full font-black text-[9px] uppercase tracking-widest border border-green-200">
                      {f.payment_status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-600 font-medium">{new Date(f.submission_date).toLocaleDateString('en-GB')}</div>
                    <div className="text-gray-300 text-[9px]">{new Date(f.submission_date).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={5} className="text-center py-20 text-gray-400 italic text-sm">No submissions found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-gray-50 border-t border-gray-100 text-[10px] text-gray-400 font-bold flex justify-between items-center px-6">
          <span>TOTAL ENTRIES: {filtered.length}</span>
          <span>© RK UNIVERSITY EXAMINATION SECTION</span>
        </div>
      </div>
    </AdminLayout>
  )
}
