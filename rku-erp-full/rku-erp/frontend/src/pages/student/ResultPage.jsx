import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function ResultPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('result')
  const [selectedSem, setSelectedSem] = useState('ALL')
  const [detailResult, setDetailResult] = useState(null)

  useEffect(() => {
    api.get('/student/exam/results')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const tabs = ['Result', 'Consolidated Performance', 'Transcript']

  if (detailResult) {
    return (
      <StudentLayout title="Result">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <button onClick={() => setDetailResult(null)} className="text-blue-600 text-sm mb-4 hover:underline">← Back</button>
          {detailResult.semesters?.map((sem, si) => (
            <div key={si} className="mb-4">
              <div className="table-header text-center py-1 rounded-t text-sm font-semibold">{sem.name}</div>
              {sem.cie_groups?.map((cie, ci) => (
                <div key={ci} className="mb-2">
                  <div className="bg-yellow-50 px-3 py-1 text-xs font-medium text-blue-600 border border-gray-200">{cie.name}</div>
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-yellow-50">
                        <th className="border border-gray-200 px-3 py-1 text-left">Course Code</th>
                        <th className="border border-gray-200 px-3 py-1 text-left">Course Name</th>
                        <th className="border border-gray-200 px-3 py-1 text-right">Obtain Marks</th>
                        <th className="border border-gray-200 px-3 py-1 text-right">Total Marks</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cie.subjects?.map((sub, subi) => (
                        <tr key={subi}>
                          <td className="border border-gray-200 px-3 py-1">{sub.code}</td>
                          <td className="border border-gray-200 px-3 py-1">{sub.name}</td>
                          <td className="border border-gray-200 px-3 py-1 text-right">{sub.obtained}</td>
                          <td className="border border-gray-200 px-3 py-1 text-right">{sub.total}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          ))}
        </div>
      </StudentLayout>
    )
  }

  return (
    <StudentLayout title="Result">
      <div className="bg-white rounded-lg shadow-sm p-4">
        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-4">
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t.toLowerCase())}
              className={`px-4 py-1.5 text-sm rounded border ${activeTab === t.toLowerCase() ? 'bg-red-800 text-white border-red-700' : 'border-gray-300 text-gray-600 hover:border-red-400'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Select Semester:</label>
            <select
              value={selectedSem}
              onChange={e => setSelectedSem(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option>ALL</option>
              <option>SEMESTER - I</option>
              <option>SEMESTER - II</option>
              <option>SEMESTER - III</option>
              <option>SEMESTER - IV</option>
            </select>
          </div>
          <input type="text" placeholder="Search" className="border border-gray-300 rounded px-3 py-1 text-sm" />
        </div>

        {/* Table */}
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              {['Enrollment No.','Name','Program','Semester','Exam','Exam Type','Result','Re-Assessment'].map(h => (
                <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-6">Loading...</td></tr>
            ) : data.filter(r => selectedSem === 'ALL' || r.semester === selectedSem).map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-3 py-2 border border-gray-200">{row.enrollment_no}</td>
                <td className="px-3 py-2 border border-gray-200">{row.name}</td>
                <td className="px-3 py-2 border border-gray-200">{row.program}</td>
                <td className="px-3 py-2 border border-gray-200">{row.semester}</td>
                <td className="px-3 py-2 border border-gray-200">{row.exam}</td>
                <td className="px-3 py-2 border border-gray-200">{row.exam_type}</td>
                <td className="px-3 py-2 border border-gray-200">
                  <button
                    onClick={() => setDetailResult(row)}
                    className="btn-primary"
                  >Result</button>
                </td>
                <td className="px-3 py-2 border border-gray-200"></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  )
}
