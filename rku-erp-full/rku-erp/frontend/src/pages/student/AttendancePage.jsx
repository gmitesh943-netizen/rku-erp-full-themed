import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function AttendancePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState('April 2026')

  useEffect(() => {
    api.get('/student/attendance')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const student = data?.student || {}
  const monthly = data?.monthly || []
  const lectures = data?.lectures || []
  const days = Array.from({ length: 30 }, (_, i) => i + 1)

  const StatusCell = ({ status }) => {
    if (!status || status === '-') return <span>-</span>
    const cls = { P: 'present', A: 'absent', H: 'holiday', S: 'suspend' }
    return <span className={cls[status] || ''}>{status}</span>
  }

  return (
    <StudentLayout title="Attendance List">
      {/* Student Info */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <div className="grid grid-cols-4 gap-3 text-sm">
          {[
            ['Name', student.name], ['Enrollment No', student.enrollment_no],
            ['College', 'FOT'], ['Department', student.department],
            ['Course', student.course], ['Semester', student.semester],
            ['Division', student.division], ['Batch', student.batch],
            ['Student Mobile No', student.mobile], ['Father Mobile no', student.father_mobile],
            ['Term Date', student.term_date],
          ].map(([label, val]) => (
            <div key={label}>
              <span className="text-gray-500 text-xs">{label}</span>
              <div className="text-sm">{val || '-'}</div>
            </div>
          ))}
          <div>
            <span className="text-gray-500 text-xs">Month</span>
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
              className="block border border-gray-300 rounded px-2 py-1 text-sm mt-0.5 focus:outline-none"
            >
              {['December 2025','January 2026','February 2026','March 2026','April 2026','May 2026'].map(m =>
                <option key={m}>{m}</option>
              )}
            </select>
          </div>
        </div>
      </div>

      {/* Month wise Average */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <h3 className="font-semibold text-gray-700 mb-3">Month wise Average Attendance List</h3>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              {['Sr. No.','Month','Total Arranged Lecture','Remaining Attendance','Total Lecture','Absent Lecture','Present Lecture','Attendance in (%)'].map(h => (
                <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-4 text-gray-500">Loading...</td></tr>
            ) : monthly.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                <td className="px-3 py-2 border border-gray-200">{row.month}</td>
                <td className="px-3 py-2 border border-gray-200">{row.total_arranged}</td>
                <td className="px-3 py-2 border border-gray-200">{row.remaining}</td>
                <td className="px-3 py-2 border border-gray-200">{row.total}</td>
                <td className="px-3 py-2 border border-gray-200">{row.absent}</td>
                <td className="px-3 py-2 border border-gray-200">{row.present}</td>
                <td className="px-3 py-2 border border-gray-200 text-blue-600">{row.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Lecture wise */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="font-semibold text-gray-700 mb-3">Lecture wise Attendance List</h3>
        <div className="overflow-x-auto">
          <table className="text-xs border-collapse" style={{ minWidth: '2000px' }}>
            <thead>
              <tr>
                <th className="px-2 py-1 border border-gray-300 bg-red-800 text-white">#</th>
                {days.map(d => (
                  <th key={d} colSpan={2} className="px-1 py-1 border border-gray-300 bg-red-800 text-white text-center" style={{ minWidth: '60px' }}>
                    {String(d).padStart(2,'0')}/04
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lectures.length === 0 ? (
                <tr><td colSpan={61} className="text-center py-6 text-gray-500">{loading ? 'Loading...' : 'No data'}</td></tr>
              ) : lectures.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                  <td className="px-2 py-1 border border-gray-200 text-center">{i + 1}</td>
                  {days.map(d => (
                    <>
                      <td key={`${i}-${d}-1`} className="px-1 py-1 border border-gray-200 text-center">
                        <StatusCell status={row.data?.[d]?.shift1} />
                      </td>
                      <td key={`${i}-${d}-2`} className="px-1 py-1 border border-gray-200 text-center">
                        <StatusCell status={row.data?.[d]?.shift2} />
                      </td>
                    </>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Legend */}
        <div className="flex gap-6 mt-3 text-xs">
          <span><span className="present">P</span> - Present</span>
          <span><span className="absent">A</span> - Absent</span>
          <span><span className="holiday">H</span> - Holiday</span>
          <span><span className="suspend">S</span> - Suspend</span>
          <span><span style={{color:'#ea580c',fontWeight:'bold'}}>R</span> - Remaining</span>
          <span><span style={{color:'#0891b2',fontWeight:'bold'}}>L</span> - Leave with Present</span>
        </div>
      </div>
    </StudentLayout>
  )
}
