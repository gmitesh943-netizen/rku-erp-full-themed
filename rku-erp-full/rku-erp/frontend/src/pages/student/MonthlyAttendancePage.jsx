import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function MonthlyAttendancePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/attendance/monthly')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const student = data?.student || {}
  const monthly = data?.monthly || []
  const courseWise = data?.course_wise || []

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
        </div>
      </div>

      {/* Month Wise */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
        <h3 className="font-semibold text-gray-700 mb-3">Month Wise Attendance</h3>
        <div className="flex justify-end mb-2">
          <input type="text" placeholder="Search" className="border border-gray-300 rounded px-3 py-1 text-sm" />
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              {['Sr. No.','Month','Lect. Conducted','Att. Filled','Att. Remaining','Attended','Absents','Attendance (%)'].map(h => (
                <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-4">Loading...</td></tr>
            ) : monthly.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                <td className="px-3 py-2 border border-gray-200">{row.month}</td>
                <td className="px-3 py-2 border border-gray-200">{row.conducted}</td>
                <td className="px-3 py-2 border border-gray-200">{row.filled}</td>
                <td className="px-3 py-2 border border-gray-200">{row.remaining}</td>
                <td className="px-3 py-2 border border-gray-200">{row.attended}</td>
                <td className="px-3 py-2 border border-gray-200">{row.absents}</td>
                <td className="px-3 py-2 border border-gray-200">{row.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Course Wise */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="font-semibold text-gray-700 mb-3">Course Wise Attendance</h3>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="table-header">
              {['Sr. No.','Course','Lect. Conducted','Att. Filled','Att. Remaining','Attended','Absents','Attendance (%)'].map(h => (
                <th key={h} className="px-3 py-2 text-left border border-red-700">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courseWise.map((row, i) => (
              <tr key={i} className={i % 2 === 0 ? '' : 'bg-gray-50'}>
                <td className="px-3 py-2 border border-gray-200">{i + 1}</td>
                <td className="px-3 py-2 border border-gray-200">{row.course}</td>
                <td className="px-3 py-2 border border-gray-200">{row.conducted}</td>
                <td className="px-3 py-2 border border-gray-200">{row.filled}</td>
                <td className="px-3 py-2 border border-gray-200">{row.remaining}</td>
                <td className="px-3 py-2 border border-gray-200">{row.attended}</td>
                <td className="px-3 py-2 border border-gray-200">{row.absents}</td>
                <td className="px-3 py-2 border border-gray-200">{row.percentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </StudentLayout>
  )
}
