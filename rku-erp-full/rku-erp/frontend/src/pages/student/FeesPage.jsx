import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function FeesPage() {
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedHead, setSelectedHead] = useState('')

  useEffect(() => {
    api.get('/student/fees')
      .then(r => setFees(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = selectedHead ? fees.filter(f => f.account_head === selectedHead) : fees
  const total = filtered.reduce((sum, f) => sum + parseFloat(f.paid_amount || 0), 0)
  const heads = [...new Set(fees.map(f => f.account_head))]

  return (
    <StudentLayout title="Pay Fees">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <select
          value={selectedHead}
          onChange={e => setSelectedHead(e.target.value)}
          className="border border-gray-300 rounded px-3 py-2 text-sm w-full mb-4 focus:outline-none focus:ring-1 focus:ring-red-700"
        >
          <option value="">Select Head</option>
          {heads.map(h => <option key={h} value={h}>{h}</option>)}
        </select>

        <h3 className="text-center font-semibold text-gray-700 mb-3">Fee Installments</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                {['Sr No.','Paid Amount','Pay Type','Account Head','Pay Date','Receipt No.','DD / Cheque No. / Order Id','Bank Name / Tracking Id','Cheque Collect Date','Cheque Due Date','Status','Download Rece...'].map(h => (
                  <th key={h} className="px-3 py-2 text-left border border-red-700 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={12} className="text-center py-6 text-gray-500">Loading...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={12} className="text-center py-6 text-gray-500">No Records Found</td></tr>
              ) : filtered.map((fee, i) => (
                <tr key={fee.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                  <td className="px-3 py-2 border border-gray-200">{parseFloat(fee.paid_amount).toFixed(2)}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.pay_type}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.account_head}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.pay_date ? new Date(fee.pay_date).toLocaleDateString('en-GB') : '-'}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.receipt_no}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.cheque_no || ''}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.bank_name || ''}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.cheque_collect_date || ''}</td>
                  <td className="px-3 py-2 border border-gray-200">{fee.cheque_due_date || ''}</td>
                  <td className="px-3 py-2 border border-gray-200">
                    <span className="status-success">{fee.status || 'Success'}</span>
                  </td>
                  <td className="px-3 py-2 border border-gray-200">
                    <button className="text-blue-600 hover:underline">Print</button>
                  </td>
                </tr>
              ))}
              {filtered.length > 0 && (
                <tr className="font-semibold bg-gray-50">
                  <td className="px-3 py-2 border border-gray-200">Total Paid Amount</td>
                  <td className="px-3 py-2 border border-gray-200">{total.toFixed(2)}</td>
                  <td colSpan={10} className="border border-gray-200"></td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </StudentLayout>
  )
}
