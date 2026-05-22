import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function HallTicketPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/exam/hallticket')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <StudentLayout title="Hall Ticket"><div className="text-center py-12">Loading...</div></StudentLayout>

  return (
    <StudentLayout title="Hall Ticket">
      <div className="bg-white rounded-lg shadow-sm p-8 card-hover max-w-4xl mx-auto border-t-4 border-red-700">
        <div className="flex justify-between items-start mb-8 pb-6 border-b border-gray-100 flex-wrap gap-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-red-50 rounded-lg flex items-center justify-center text-3xl font-bold text-red-700">RKU</div>
            <div>
              <h1 className="text-xl font-black text-gray-800 uppercase tracking-tight">RK University, Rajkot</h1>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Hall Ticket - Summer 2026 Examination</p>
            </div>
          </div>
          <div className="w-24 h-28 border-2 border-gray-200 rounded overflow-hidden shadow-sm">
            {data?.photo_url ? (
              <img src={`http://localhost:5000${data.photo_url}`} alt="Student" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-300 text-xs">PHOTO</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 mb-8">
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Student Name</span>
            <span className="text-sm font-bold text-gray-800 uppercase">{data?.student_name}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Enrollment No.</span>
            <span className="text-sm font-bold text-gray-800">{data?.enrollment_no}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Course</span>
            <span className="text-sm font-bold text-gray-800 uppercase">{data?.course}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Semester</span>
            <span className="text-sm font-bold text-gray-800 uppercase">{data?.semester}</span>
          </div>
          <div className="flex justify-between border-b border-gray-50 pb-2 md:col-span-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase">Exam Center</span>
            <span className="text-sm font-bold text-gray-800 uppercase">{data?.exam_center}</span>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-black text-gray-800 uppercase tracking-widest mb-4 flex items-center gap-2">
            <span className="w-4 h-0.5 bg-red-700"></span>
            Examination Subjects
          </h3>
          <div className="table-responsive">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-200 px-4 py-2 text-left w-16">Sr.</th>
                  <th className="border border-gray-200 px-4 py-2 text-left w-32">Course Code</th>
                  <th className="border border-gray-200 px-4 py-2 text-left">Course Name</th>
                </tr>
              </thead>
              <tbody>
                {data?.subjects.map((sub, i) => (
                  <tr key={i}>
                    <td className="border border-gray-200 px-4 py-2 text-center">{i + 1}</td>
                    <td className="border border-gray-200 px-4 py-2 font-bold text-red-800">{sub.code}</td>
                    <td className="border border-gray-200 px-4 py-2 uppercase font-medium">{sub.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-between items-end mt-12">
          <div className="text-[10px] text-gray-400">
            <p>Generated on: {new Date().toLocaleString()}</p>
            <p>IP Address: 192.168.1.1 (System Logged)</p>
          </div>
          <div className="text-center">
            <div className="w-32 h-12 border-b border-gray-300 mb-1 mx-auto italic text-gray-300 flex items-center justify-center">Signature</div>
            <p className="text-[10px] font-bold text-gray-500 uppercase">Controller of Examinations</p>
          </div>
        </div>

        <div className="mt-8 flex justify-center no-print">
          <button onClick={() => window.print()} className="bg-gradient-to-r from-red-700 to-red-700 text-white px-8 py-2 rounded-full text-sm font-bold shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
            🖨️ Print Hall Ticket
          </button>
        </div>
      </div>
    </StudentLayout>
  )
}
