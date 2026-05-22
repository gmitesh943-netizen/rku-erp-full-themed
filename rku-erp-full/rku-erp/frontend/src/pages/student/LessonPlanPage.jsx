import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function LessonPlanPage() {
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/student/lesson-plan')
      .then(r => setPlans(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  // Group by subject and unit
  const grouped = plans.reduce((acc, p) => {
    if (!acc[p.subject]) acc[p.subject] = {}
    if (!acc[p.subject][p.unit_no]) acc[p.subject][p.unit_no] = []
    acc[p.subject][p.unit_no].push(p)
    return acc
  }, {})

  return (
    <StudentLayout title="Lesson Plan & Progress">
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading lesson plans...</div>
        ) : Object.entries(grouped).length > 0 ? Object.entries(grouped).map(([subject, units]) => (
          <div key={subject} className="bg-white rounded-xl shadow-sm overflow-hidden card-hover">
            <div className="bg-gradient-to-r from-red-700 to-red-700 px-6 py-3 flex justify-between items-center text-white">
              <h3 className="font-bold tracking-wide">{subject}</h3>
              <span className="text-[10px] bg-white bg-opacity-20 px-2 py-0.5 rounded-full">SEM-IV</span>
            </div>
            <div className="p-4">
              {Object.entries(units).map(([unitNo, topics]) => (
                <div key={unitNo} className="mb-4 last:mb-0">
                  <h4 className="text-xs font-bold text-red-800 mb-2 uppercase tracking-widest border-b border-red-50 pb-1">Unit {unitNo}</h4>
                  <div className="space-y-2">
                    {topics.map((t) => (
                      <div key={t.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition border border-transparent hover:border-gray-100">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${t.status === 'Completed' ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' : 'bg-gray-300'}`} />
                          <span className="text-sm text-gray-700">{t.topic}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          {t.completion_date && (
                            <span className="text-[10px] text-gray-400 italic">Done: {new Date(t.completion_date).toLocaleDateString('en-GB')}</span>
                          )}
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                            t.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                          }`}>{t.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )) : (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center text-gray-400">
            <div className="text-5xl mb-4">📚</div>
            <p className="text-sm italic">No lesson plans found for your current semester.</p>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
