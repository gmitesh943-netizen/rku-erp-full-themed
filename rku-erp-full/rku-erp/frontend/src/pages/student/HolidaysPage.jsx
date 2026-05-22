import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function HolidaysPage() {
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get('/student/holidays')
      .then(r => setHolidays(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = holidays.filter(h =>
    h.name?.toLowerCase().includes(search.toLowerCase()) ||
    h.description?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <StudentLayout title="Holiday List">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex justify-end mb-3">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search"
            className="border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-red-700"
          />
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              <th className="px-3 py-2 text-left border border-red-700 w-16">Sr. No.</th>
              <th className="px-3 py-2 text-left border border-red-700">Holiday Name</th>
              <th className="px-3 py-2 text-left border border-red-700">From Date</th>
              <th className="px-3 py-2 text-left border border-red-700">To Date</th>
              <th className="px-3 py-2 text-left border border-red-700">Description</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="text-center py-6">Loading...</td></tr>
            ) : filtered.map((h, i) => (
              <tr key={h.id} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                <td className="px-3 py-2 border border-gray-200">{h.name}</td>
                <td className="px-3 py-2 border border-gray-200">{h.from_date ? new Date(h.from_date).toLocaleDateString('en-GB') : '-'}</td>
                <td className="px-3 py-2 border border-gray-200">{h.to_date ? new Date(h.to_date).toLocaleDateString('en-GB') : '-'}</td>
                <td className="px-3 py-2 border border-gray-200">{h.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  )
}
