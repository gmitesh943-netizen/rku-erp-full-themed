import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

const COURSES = [
  { code: 'BCA522', name: 'ADVANCED JAVA' },
  { code: 'BCA423', name: 'OPERATING SYSTEMS' },
  { code: 'BCA521', name: 'WINDOWS APPLICATION DEVELOPMENT USING C#' },
  { code: 'BCA419', name: 'WEB DEVELOPMENT FRAMEWORK' },
  { code: 'ESL005', name: 'ENGLISH AS A SECOND LANGUAGE-III' },
]

const QUESTIONS = [
  'The faculty is punctual and regular in taking classes.',
  'The faculty explains concepts clearly and effectively.',
  'The faculty encourages student participation and interaction.',
  'The faculty uses appropriate teaching aids and materials.',
  'The faculty is approachable and helpful outside of class hours.',
  'The faculty provides timely feedback on assignments and exams.',
  'The overall teaching quality of this faculty is satisfactory.',
]

const RATING_LABELS = ['Poor', 'Below Avg', 'Average', 'Good', 'Excellent']

export default function FeedbackPage() {
  const [faculty, setFaculty] = useState([])
  const [selectedFaculty, setSelectedFaculty] = useState('')
  const [selectedCourse, setSelectedCourse] = useState('')
  const [category, setCategory] = useState('Faculty Feedback (FOT)')
  const [showDropdown, setShowDropdown] = useState(false)
  const [ratings, setRatings] = useState(QUESTIONS.map(() => 0))
  const [remarks, setRemarks] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.get('/student/faculty-list')
      .then(r => setFaculty(r.data))
      .catch(console.error)
  }, [])

  const setRating = (qIndex, value) => {
    setRatings(prev => prev.map((r, i) => i === qIndex ? value : r))
  }

  const allRated = ratings.every(r => r > 0)
  const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedFaculty || !selectedCourse) {
      alert('Please select Faculty and Course.')
      return
    }
    if (!allRated) {
      alert('Please rate all questions before submitting.')
      return
    }
    setSubmitting(true)
    try {
      const facId = faculty.find(f => f.name === selectedFaculty)?.id
      await api.post('/student/feedback', {
        faculty_id: facId,
        course_code: selectedCourse.split(' - ')[0],
        ratings: ratings,
        remarks: remarks
      })
      setSubmitted(true)
    } catch (err) {
      alert('Error submitting feedback')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = () => {
    setSelectedFaculty('')
    setSelectedCourse('')
    setRatings(QUESTIONS.map(() => 0))
    setRemarks('')
    setSubmitted(false)
  }

  if (submitted) {
    return (
      <StudentLayout title="Feedback for Faculty">
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <div className="text-5xl mb-4">✅</div>
          <h2 className="text-xl font-bold text-green-600 mb-2">Feedback Submitted Successfully!</h2>
          <p className="text-sm text-gray-500 mb-1">Faculty: <strong>{selectedFaculty}</strong></p>
          <p className="text-sm text-gray-500 mb-4">Course: <strong>{selectedCourse}</strong></p>
          <p className="text-sm text-gray-500 mb-6">Average Rating: <strong className="text-red-700">{avgRating.toFixed(1)} / 5</strong></p>
          <button onClick={handleReset} className="bg-gradient-to-r from-red-500 to-red-500 text-white px-6 py-2 rounded text-sm font-medium hover:opacity-90 transition shadow">
            Submit Another Feedback
          </button>
        </div>
      </StudentLayout>
    )
  }

  return (
    <StudentLayout title="Feedback for Faculty">
      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-semibold text-gray-700">📋 Select Faculty & Course</h3>
            <div className="flex gap-2">
              <span className="bg-yellow-100 text-yellow-700 text-xs px-3 py-1 rounded-full font-medium">Pending Feedback</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-2">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Feedback Category*</label>
              <select value={category} onChange={e => setCategory(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-700">
                <option>Faculty Feedback (FOT)</option>
              </select>
            </div>

            <div className="relative">
              <label className="block text-xs font-medium text-gray-600 mb-1">Faculty*</label>
              <div
                className="border border-gray-300 rounded px-3 py-2 text-sm cursor-pointer flex items-center justify-between hover:border-red-400 transition"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <span className={selectedFaculty ? 'text-gray-800' : 'text-gray-400'}>
                  {selectedFaculty || 'Select Faculty'}
                </span>
                <span className="text-gray-400">{showDropdown ? '▲' : '▼'}</span>
              </div>
              {showDropdown && (
                <div className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-xl max-h-64 overflow-y-auto mt-1">
                  <div className="px-4 py-2 bg-red-700 text-white text-xs cursor-pointer"
                    onClick={() => { setSelectedFaculty(''); setShowDropdown(false) }}>
                    — Select Faculty —
                  </div>
                  {faculty.map(f => (
                    <div key={f.id}
                      className={`px-4 py-2 text-sm cursor-pointer transition ${selectedFaculty === f.name ? 'bg-red-50 text-red-800 font-medium' : 'hover:bg-gray-50'}`}
                      onClick={() => { setSelectedFaculty(f.name); setShowDropdown(false) }}>
                      {f.name}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Course*</label>
              <select value={selectedCourse} onChange={e => setSelectedCourse(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-700">
                <option value="">Select Course</option>
                {COURSES.map(c => (
                  <option key={c.code} value={`${c.code} - ${c.name}`}>{c.code} - {c.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {selectedFaculty && selectedCourse && (
          <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-1">📝 Rate the Faculty</h3>
            <p className="text-xs text-gray-400 mb-4">Faculty: <strong>{selectedFaculty}</strong> | Course: <strong>{selectedCourse}</strong></p>

            <table className="w-full text-xs border-collapse mb-4">
              <thead>
                <tr className="table-header">
                  <th className="px-3 py-2 border border-red-700 text-left w-10">Sr.</th>
                  <th className="px-3 py-2 border border-red-700 text-left">Question</th>
                  {RATING_LABELS.map((label, i) => (
                    <th key={i} className="px-2 py-2 border border-red-700 text-center w-16">{label}<br /><span className="text-[10px] font-normal">({i + 1})</span></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {QUESTIONS.map((q, qi) => (
                  <tr key={qi} className={qi % 2 === 0 ? '' : 'bg-gray-50'}>
                    <td className="px-3 py-2 border border-gray-200 text-center">{qi + 1}</td>
                    <td className="px-3 py-2 border border-gray-200">{q}</td>
                    {RATING_LABELS.map((_, ri) => (
                      <td key={ri} className="px-2 py-2 border border-gray-200 text-center">
                        <input
                          type="radio"
                          name={`q${qi}`}
                          checked={ratings[qi] === ri + 1}
                          onChange={() => setRating(qi, ri + 1)}
                          className="accent-red-700 w-4 h-4 cursor-pointer"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mb-4">
              <label className="block text-xs font-medium text-gray-600 mb-1">Additional Remarks (Optional)</label>
              <textarea rows="3" value={remarks} onChange={e => setRemarks(e.target.value)}
                placeholder="Any additional comments or suggestions..."
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-red-700" />
            </div>

            <div className="flex items-center justify-between">
              <div className="text-xs text-gray-500">
                {allRated
                  ? <span className="text-green-600 font-medium">✅ All questions rated — Average: {avgRating.toFixed(1)}/5</span>
                  : <span className="text-orange-500">⚠️ Please rate all {QUESTIONS.length} questions</span>
                }
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={handleReset}
                  className="px-5 py-2 border border-gray-300 rounded text-sm hover:bg-gray-50 transition">Reset</button>
                <button type="submit" disabled={submitting || !allRated}
                  className={`px-6 py-2 rounded text-sm font-medium transition shadow ${allRated ? 'bg-gradient-to-r from-red-500 to-red-500 text-white hover:opacity-90' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </div>
          </div>
        )}

        {(!selectedFaculty || !selectedCourse) && (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center text-gray-400">
            <p className="text-sm">Please select a <strong>Faculty</strong> and <strong>Course</strong> above to start giving feedback.</p>
          </div>
        )}
      </form>
    </StudentLayout>
  )
}
