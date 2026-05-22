import { useState, useEffect } from 'react'
import AdminLayout from '../../components/layout/AdminLayout'
import api from '../../api'

export default function AdminTimetable() {
  const [course, setCourse] = useState('BCA')
  const [semester, setSemester] = useState('Sem-IV')
  const [division, setDivision] = useState('D')
  
  const [gridData, setGridData] = useState({}) // { 'Monday-08:30': { subject: '', faculty: '' } }
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  const timeSlots = [
    { start: '08:00', end: '08:55', label: '08:00 AM to 08:55 AM' },
    { start: '08:55', end: '09:45', label: '08:55 AM to 09:45 AM' },
    { isRecess: true, label: 'RECESS OF 15 MINUTES', start: '09:45', end: '10:00' },
    { start: '10:00', end: '10:50', label: '10:00 AM to 10:50 AM' },
    { start: '10:50', end: '11:40', label: '10:50 AM to 11:40 AM' },
    { isRecess: true, label: 'RECESS OF 50 MINUTES', start: '11:40', end: '12:30' },
    { start: '12:30', end: '01:20', label: '12:30 PM to 01:20 PM' },
    { start: '01:20', end: '02:10', label: '01:20 PM to 02:10 PM' },
    { isRecess: true, label: 'RECESS OF 15 MINUTES', start: '02:10', end: '02:25' },
    { start: '02:25', end: '03:15', label: '02:25 PM to 03:15 PM' },
    { start: '03:15', end: '04:05', label: '03:15 PM to 04:05 PM' },
  ]

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const loadTimetable = async () => {
    setLoading(true)
    try {
      const res = await api.get(`/admin/timetable?course=${course}&semester=${semester}&division=${division}`)
      const newGrid = {}
      res.data.forEach(slot => {
        newGrid[`${slot.day}-${slot.slot_start}`] = {
          subject: slot.subject_short || '',
          faculty: slot.faculty_short || ''
        }
      })
      setGridData(newGrid)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTimetable()
  }, [course, semester, division])

  const handleCellChange = (day, startTime, field, value) => {
    setGridData(prev => ({
      ...prev,
      [`${day}-${startTime}`]: {
        ...(prev[`${day}-${startTime}`] || {}),
        [field]: value
      }
    }))
  }

  const saveTimetable = async () => {
    setSaving(true)
    const slots = []
    days.forEach(day => {
      timeSlots.forEach(ts => {
        if (ts.isRecess) {
          slots.push({
            day,
            slot_start: ts.start,
            slot_end: ts.end,
            is_recess: true,
            subject: 'RECESS',
            subject_short: '',
            faculty_short: ''
          })
        } else {
          const cell = gridData[`${day}-${ts.start}`]
          if (cell && (cell.subject || cell.faculty)) {
            slots.push({
              day,
              slot_start: ts.start,
              slot_end: ts.end,
              is_recess: false,
              subject: cell.subject,
              subject_short: cell.subject,
              faculty_short: cell.faculty
            })
          }
        }
      })
    })

    try {
      await api.post('/admin/timetable', { course, semester, division, slots })
      setMessage({ text: 'Timetable saved successfully!', type: 'success' })
      setTimeout(() => setMessage({ text: '', type: '' }), 3000)
    } catch (err) {
      setMessage({ text: 'Error saving timetable', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout title="Weekly Timetable Grid">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Selection Header */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Course</label>
            <select value={course} onChange={e => setCourse(e.target.value)} className="w-full border-gray-200 rounded-lg text-xs font-bold focus:ring-red-500 focus:border-red-500">
              <option value="BCA">BCA</option>
              <option value="BBA">BBA</option>
              <option value="B.Tech">B.Tech</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Semester</label>
            <select value={semester} onChange={e => setSemester(e.target.value)} className="w-full border-gray-200 rounded-lg text-xs font-bold focus:ring-red-500 focus:border-red-500">
              {['Sem-I','Sem-II','Sem-III','Sem-IV','Sem-V','Sem-VI','Sem-VII','Sem-VIII'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Division</label>
            <select value={division} onChange={e => setDivision(e.target.value)} className="w-full border-gray-200 rounded-lg text-xs font-bold focus:ring-red-500 focus:border-red-500">
              {['A','B','C','D','E'].map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <button 
            onClick={saveTimetable} 
            disabled={saving || loading}
            className="w-full bg-red-700 hover:bg-red-800 text-white py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-red-100 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {message.text && (
          <div className={`m-4 p-3 text-[11px] font-bold rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'}`}>
            {message.text}
          </div>
        )}

        <div className="overflow-x-auto p-4">
          <table className="w-full border-collapse border border-gray-200 table-fixed min-w-[1000px]">
            <thead>
              <tr className="bg-red-700 text-white">
                <th className="border border-red-800 p-2 text-[11px] font-black w-32">LECTURE #</th>
                {days.map(day => (
                  <th key={day} className="border border-red-800 p-2 text-[11px] font-black uppercase tracking-wider">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {timeSlots.map((ts, idx) => (
                <tr key={idx} className={ts.isRecess ? 'bg-orange-50/50' : 'hover:bg-gray-50/50'}>
                  <td className="border border-gray-200 p-2 text-center align-middle">
                    <div className="text-[10px] font-black text-gray-800">{ts.isRecess ? 'RECESS' : `Lecture ${idx - (idx > 5 ? 2 : idx > 2 ? 1 : 0) + 1}`}</div>
                    <div className="text-[9px] text-gray-400 font-bold whitespace-pre-line mt-0.5">{ts.label.replace(' to ', '\nto\n')}</div>
                  </td>
                  {ts.isRecess ? (
                    <td colSpan={6} className="border border-gray-200 p-2 text-center text-[10px] font-black text-orange-600 uppercase tracking-[0.3em]">
                      {ts.label}
                    </td>
                  ) : (
                    days.map(day => (
                      <td key={day} className="border border-gray-200 p-1">
                        <input
                          type="text"
                          placeholder="Subject"
                          value={gridData[`${day}-${ts.start}`]?.subject || ''}
                          onChange={e => handleCellChange(day, ts.start, 'subject', e.target.value)}
                          className="w-full border-none p-1 text-[10px] font-bold text-blue-600 focus:ring-0 placeholder:text-gray-300 bg-transparent text-center"
                        />
                        <input
                          type="text"
                          placeholder="Faculty"
                          value={gridData[`${day}-${ts.start}`]?.faculty || ''}
                          onChange={e => handleCellChange(day, ts.start, 'faculty', e.target.value)}
                          className="w-full border-none p-1 text-[9px] font-black text-gray-400 focus:ring-0 uppercase placeholder:text-gray-200 bg-transparent text-center border-t border-gray-50 mt-1"
                        />
                      </td>
                    ))
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-[9px] font-black text-gray-400 uppercase tracking-widest">
          <span>Tip: Enter subject in first box and faculty name in second box.</span>
          <span>© RK University Management System</span>
        </div>
      </div>
    </AdminLayout>
  )
}
