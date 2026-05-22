import StudentLayout from '../../components/layout/StudentLayout'

const ANNOUNCEMENTS = [
  {
    id: 1,
    from: 'ALPA KARSHANBHAI MAKVANA',
    subject: 'Advanced Java - Lab Assignment',
    message: 'Dear Students, Please complete the Advanced Java lab assignment on Multithreading and submit it by this Friday. Refer to the chapter notes shared on the portal.',
    date: '2026-04-28'
  },
  {
    id: 2,
    from: 'DIPESH JANAKBHAI BHUNDIYA',
    subject: 'Operating Systems - Unit Test Reminder',
    message: 'Unit Test-2 for Operating Systems will be conducted on 5th May 2026. Syllabus includes Process Management, Memory Management and File Systems. Prepare accordingly.',
    date: '2026-04-25'
  },
  {
    id: 3,
    from: 'NEHA RAJESHBHAI CHAUHAN',
    subject: 'WAD C# - Project Submission',
    message: 'Final Project submission for Windows Application Development using C# is due on 10th May. Projects must include source code and a project report. Late submissions will not be accepted.',
    date: '2026-04-22'
  }
]

export default function MentorAnnouncementPage() {
  const formatDate = (d) => new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

  return (
    <StudentLayout title="Mentor Announcement">
      <div className="space-y-4">
        {ANNOUNCEMENTS.map((ann) => (
          <div key={ann.id} className="bg-white rounded-lg shadow-sm p-5 border-l-4 border-red-500">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-xs text-gray-500 mb-0.5">From</p>
                <p className="text-sm font-semibold text-gray-800">{ann.from}</p>
              </div>
              <span className="text-xs text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{formatDate(ann.date)}</span>
            </div>
            <div className="mb-3">
              <p className="text-xs text-gray-500 mb-0.5">Subject</p>
              <p className="text-sm font-medium text-red-800">{ann.subject}</p>
            </div>
            <div className="bg-gray-50 rounded p-3">
              <p className="text-sm text-gray-700 leading-relaxed">{ann.message}</p>
            </div>
          </div>
        ))}

        {ANNOUNCEMENTS.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm p-10 text-center text-gray-400">
            <div className="text-4xl mb-3"><i className="fa-solid fa-bullhorn text-gray-400"></i></div>
            <p>No mentor announcements at this time.</p>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
