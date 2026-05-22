import { useState, useEffect } from 'react'
import StudentLayout from '../../components/layout/StudentLayout'
import api from '../../api'

export default function ExamFormPage() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const fetchStatus = () => {
    setLoading(true)
    api.get('/student/exam/form-status')
      .then(r => setStatus(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchStatus()
  }, [])

  const handleSubmit = async () => {
    if (status?.paid) return
    
    if (!confirm('Are you sure you want to submit the exam form and pay the fee?')) return

    setSubmitting(true)
    try {
      await api.post('/student/exam/submit-form', {
        semester: status?.student_semester || 'Sem-IV',
        fee: status?.fee || 1500
      })
      alert('Exam form submitted successfully!')
      fetchStatus()
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting form')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <StudentLayout title="Exam Form"><div className="text-center py-12">Loading...</div></StudentLayout>

  return (
    <StudentLayout title="Exam Form">
      <div className="bg-white rounded-xl shadow-sm p-8 card-hover max-w-2xl mx-auto border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-red-50 text-red-700 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 shadow-inner">📝</div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Regular Examination Form</h2>
          <p className="text-sm text-gray-400 font-medium">
            {status?.student_semester || 'Semester'} | {status?.exam_session || 'Summer 2026'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-8">
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Form Status</span>
            <span className={`text-xs font-black uppercase tracking-widest ${status?.paid ? 'text-blue-600' : 'text-green-600'}`}>
              {status?.paid ? 'SUBMITTED' : (status?.status || 'OPEN')}
            </span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Last Date of Submission</span>
            <span className="text-sm font-bold text-red-600">{status?.deadline}</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Examination Fee</span>
            <span className="text-base font-black text-gray-800">₹{status?.fee}</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-100">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Payment Status</span>
            <span className={`text-xs font-black uppercase tracking-widest ${status?.paid ? 'text-green-600' : 'text-orange-500'}`}>
              {status?.paid ? 'PAID' : 'PENDING'}
            </span>
          </div>
          {status?.paid && status?.submission && (
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
              <span className="text-xs font-bold text-green-700 uppercase tracking-wider">Submission Date</span>
              <span className="text-sm font-bold text-green-700">
                {new Date(status.submission.submission_date).toLocaleDateString('en-GB')}
              </span>
            </div>
          )}
        </div>

        {!status?.paid ? (
          <>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-8 flex gap-3 items-start">
              <span className="text-xl">ℹ️</span>
              <p className="text-xs text-blue-800 leading-relaxed font-medium">
                <strong>Important Notice:</strong> Please ensure all your academic and personal details are correct. Once the form is submitted and the fee is paid, changes cannot be made. 
                The examination fee is non-refundable.
              </p>
            </div>

            <button 
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full bg-red-700 hover:bg-red-800 text-white py-4 rounded-xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-red-100 transition-all active:scale-[0.98] disabled:bg-gray-300 disabled:shadow-none"
            >
              {submitting ? 'Processing Payment...' : 'Fill & Pay Exam Fee'}
            </button>
          </>
        ) : (
          <div className="bg-green-100 border border-green-200 rounded-xl p-6 text-center shadow-inner">
            <div className="text-3xl mb-2">✅</div>
            <h3 className="text-green-800 font-bold text-lg mb-1">Form Submitted!</h3>
            <p className="text-green-700 text-xs">Your examination form has been successfully processed. You can now download your hall ticket once it is released.</p>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
