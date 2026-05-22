import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function ExamTimetablePage() {
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/exam/timetable')
      .then(r => setExams(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <StudentLayout title="Exam Time-Table">
      <div className="bg-white rounded-lg shadow-sm p-4 card-hover">
        <div className="mb-6 flex justify-between items-center flex-wrap gap-2">
          <div>
            <h2 className="text-base font-bold text-gray-800">Regular Exam - Summer 2026</h2>
            <p className="text-xs text-gray-400">Semester: IV | Computer Science</p>
          </div>
          <button className="text-[10px] bg-red-100 text-red-800 px-3 py-1 rounded-full font-bold hover:bg-red-200 transition">
            📥 Download PDF
          </button>
        </div>

        <div className="table-responsive">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="table-header">
                <th className="border border-red-700 px-4 py-3 text-left w-12">Sr.</th>
                <th className="border border-red-700 px-4 py-3 text-left">Date</th>
                <th className="border border-red-700 px-4 py-3 text-left">Subject</th>
                <th className="border border-red-700 px-4 py-3 text-left">Time Slot</th>
                <th className="border border-red-700 px-4 py-3 text-left">Room / Block</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="text-center py-8 text-gray-400">Loading timetable...</td></tr>
              ) : exams.map((ex, i) => (
                <tr key={i} className="table-row-hover">
                  <td className="border border-gray-200 px-4 py-3 text-center font-medium">{i + 1}</td>
                  <td className="border border-gray-200 px-4 py-3 font-semibold text-red-800">
                    {new Date(ex.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', weekday: 'short' })}
                  </td>
                  <td className="border border-gray-200 px-4 py-3 font-medium">{ex.subject}</td>
                  <td className="border border-gray-200 px-4 py-3 text-blue-600 font-medium">{ex.time}</td>
                  <td className="border border-gray-200 px-4 py-3">
                    <span className="bg-gray-100 px-2 py-0.5 rounded font-bold text-gray-700">{ex.room}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 p-4 bg-orange-50 rounded-lg border border-orange-100">
          <h4 className="text-xs font-bold text-orange-700 mb-2 uppercase tracking-widest">⚠️ Instructions:</h4>
          <ul className="list-disc list-inside text-[11px] text-orange-800 space-y-1">
            <li>Reporting time is 30 minutes before the start of the examination.</li>
            <li>Carry your physical Hall Ticket and Student ID card.</li>
            <li>Electronic gadgets (Mobile, Smartwatch) are strictly prohibited.</li>
            <li>Follow the seating arrangement displayed on the notice board.</li>
          </ul>
        </div>
      </div>
    </StudentLayout>
  )
}
