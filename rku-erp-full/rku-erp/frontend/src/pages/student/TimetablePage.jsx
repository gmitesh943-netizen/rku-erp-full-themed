import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function TimetablePage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/timetable')
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const days = ['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY']
  const slots = data?.slots || []
  const grid = data?.grid || {}
  const subjects = data?.subjects || []
  const faculty = data?.faculty || []

  return (
    <StudentLayout title="Time Table">
      {loading ? <div className="text-center py-10">Loading...</div> : (
        <div className="bg-white rounded-lg shadow-sm p-4 overflow-x-auto">
          <div className="min-w-[1000px]">
            {/* Header info */}
            <div className="border border-gray-300 mb-2">
              <div className="bg-red-600 text-white text-center font-bold py-1 text-sm">FACULTY OF TECHNOLOGY</div>
              <div className="grid grid-cols-4 text-xs border-t border-gray-300">
                <div className="p-2 border-r border-gray-300">Dept.: {data?.dept || 'Computer Science'}</div>
                <div className="p-2 border-r border-gray-300">A.Y.: {data?.ay || '2025-2026'}</div>
                <div className="p-2 border-r border-gray-300">Term Start Date: {data?.term_start}</div>
                <div className="p-2">Term End Date: {data?.term_end}</div>
              </div>
              <div className="grid grid-cols-2 text-xs border-t border-gray-300">
                <div className="p-2 border-r border-gray-300 text-center font-bold">DIVISION TIME TABLE</div>
                <div className="p-2 text-center font-bold">{data?.division || 'SEM-IV DIVISION - D'}</div>
              </div>
            </div>

            {/* Timetable grid */}
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr>
                  <th className="border border-gray-300 p-2 bg-gray-100 w-24">Lecture #</th>
                  {days.map(d => (
                    <th key={d} className="border border-gray-300 p-2 bg-gray-100">{d}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {slots.map((slot, i) => (
                  <tr key={i}>
                    <td className="border border-gray-300 p-2 text-center bg-gray-50 whitespace-nowrap">
                      {slot.start}<br/>to<br/>{slot.end}
                    </td>
                    {slot.is_recess ? (
                      <td colSpan={6} className="border border-gray-300 p-1 text-center text-orange-500 font-semibold text-xs">
                        RECESS OF {slot.recess_minutes} MINUTES
                      </td>
                    ) : days.map(day => {
                      const cell = grid[slot.id]?.[day]
                      return (
                        <td key={day} className="border border-gray-300 p-1">
                          {cell ? (
                            <div className="bg-red-100 border border-red-300 rounded p-1 text-xs text-center">
                              <div className="font-medium text-red-900">{cell.subject}</div>
                              <div className="text-red-700">{cell.location}</div>
                            </div>
                          ) : ''}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Legend */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <h4 className="font-semibold text-sm mb-2">Subject Full Name</h4>
                {subjects.map((s, i) => (
                  <div key={i} className="text-xs flex gap-2">
                    <span className="font-medium w-20">{s.short}</span>
                    <span>-</span>
                    <span>{s.full}</span>
                  </div>
                ))}
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-2">Faculty Full Name</h4>
                {faculty.map((f, i) => (
                  <div key={i} className="text-xs flex gap-2">
                    <span className="font-medium w-10">{f.short}</span>
                    <span>-</span>
                    <span>{f.full}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  )
}
