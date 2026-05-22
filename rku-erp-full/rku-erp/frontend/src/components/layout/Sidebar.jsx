import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import useAuthStore from '../../store/authStore'

const studentMenuItems = [
  {
    color: 'bg-orange-50', label: 'Home', children: [
      { label: 'Profile', path: '/student/profile' },
      { label: 'Dashboard', path: '/student' },
    ]
  },
  {
    color: 'bg-yellow-50', label: 'Fees', children: [
      { label: 'Fee Details', path: '/student/fees' }
    ]
  },
  {
    color: 'bg-purple-50', label: 'Academics', children: [
      { label: 'Time-Table', path: '/student/timetable' },
      { label: 'Attendance', children: [
        { label: 'Lecture wise Attendance', path: '/student/attendance/lecture' },
        { label: 'Month & Subject wise Attendance', path: '/student/attendance/monthly' },
      ]},
      { label: 'Add Leave Application', path: '/student/leave' },
      { label: 'Mentor Announcement', path: '/student/mentor' },
      { label: 'View Lesson Plan', path: '/student/lessonplan' },
      { label: 'Internal Exam Result', path: '/student/internal-result' },
    ]
  },
  { color: 'bg-blue-50', label: 'Holidays', path: '/student/holidays' },
  { color: 'bg-orange-50', label: 'Announcements', path: '/student/announcements' },
  {
    color: 'bg-pink-50', label: 'Exam', children: [
      { label: 'Time-Table', path: '/student/exam/timetable' },
      { label: 'Hall Ticket', path: '/student/exam/hallticket' },
      { label: 'Exam Form', path: '/student/exam/form' },
      { label: 'Result', path: '/student/exam/result' },
    ]
  },
  {
    color: 'bg-blue-50', label: 'Facilities', children: [
      { label: 'Hostel', children: [
        { label: 'Hostel Request', path: '/student/hostel' }
      ]},
      { label: 'Transport', children: [
        { label: 'Transport Request', path: '/student/transport' },
        { label: 'Change Route & Boarding Point', path: '/student/transport/change' },
        { label: 'Cancellation Transport Request', path: '/student/transport/cancel' },
      ]},
    ]
  },
  {
    color: 'bg-indigo-50', label: 'Other', children: [
      { label: 'Achievement', path: '/student/achievement' },
      { label: 'Other Details', path: '/student/other-details' },
    ]
  },
  { color: 'bg-purple-50', label: 'Feedback for Faculty', path: '/student/feedback' },
  { color: 'bg-orange-50', label: 'Lodge Grievance', path: '/student/grievance' },
]

const adminMenuItems = [
  { label: 'Dashboard', path: '/admin' },
  { label: 'Exam Forms', path: '/admin/exam-forms' },
  {
    label: 'Students', children: [
      { label: 'Manage Students', path: '/admin/students' },
      { label: 'Add Student', path: '/admin/students/add' },
    ]
  },
  { label: 'Attendance', path: '/admin/attendance' },
  { label: 'Results', path: '/admin/results' },
  { label: 'Fees', path: '/admin/fees' },
  { label: 'Timetable', path: '/admin/timetable' },
  { label: 'Holidays', path: '/admin/holidays' },
  { label: 'Announcements', path: '/admin/announcements' },
  {
    label: 'Requests', children: [
      { label: 'Achievements', path: '/admin/achievements' },
      { label: 'Leave Apps', path: '/admin/leaves' },
      { label: 'Grievances', path: '/admin/grievances' },
      { label: 'Transport', path: '/admin/transport' },
      { label: 'Hostel', path: '/admin/hostel' },
    ]
  },
  { label: 'Faculty Feedback', path: '/admin/feedback' },
  { label: 'Lesson Plan', path: '/admin/lesson-plan' },
]

const icons = {
  Home: <i className="fa-solid fa-house"></i>,
  Fees: <i className="fa-solid fa-coins"></i>,
  Academics: <i className="fa-solid fa-graduation-cap"></i>,
  Holidays: <i className="fa-solid fa-calendar-days"></i>,
  Announcements: <i className="fa-solid fa-bell"></i>,
  Exam: <i className="fa-solid fa-file-lines"></i>,
  Facilities: <i className="fa-solid fa-building"></i>,
  Other: <i className="fa-solid fa-paperclip"></i>,
  'Feedback for Faculty': <i className="fa-solid fa-comment-dots"></i>,
  'Lodge Grievance': <i className="fa-solid fa-clipboard-list"></i>,
  Dashboard: <i className="fa-solid fa-chart-pie"></i>,
  'Exam Forms': <i className="fa-solid fa-file-signature"></i>,
  Students: <i className="fa-solid fa-users-gear"></i>,
  Attendance: <i className="fa-solid fa-clipboard-user"></i>,
  Results: <i className="fa-solid fa-square-poll-vertical"></i>,
  Timetable: <i className="fa-solid fa-calendar-week"></i>,
  Requests: <i className="fa-solid fa-toolbox"></i>,
  'Faculty Feedback': <i className="fa-solid fa-comments"></i>,
  'Lesson Plan': <i className="fa-solid fa-book-open"></i>,
}

function MenuItem({ item, depth = 0, onNavigate }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const isActive = item.path && location.pathname === item.path
  const hasChildren = item.children && item.children.length > 0
  const isChildActive = hasChildren && item.children.some(c =>
    c.path === location.pathname || (c.children && c.children.some(cc => cc.path === location.pathname))
  )

  const handleClick = () => {
    if (item.path) {
      navigate(item.path)
      if (onNavigate) onNavigate()
    } else {
      setOpen(!open)
    }
  }

  const iconBg = {
    Dashboard: 'bg-red-50',
    Students: 'bg-purple-50',
    Attendance: 'bg-blue-50',
    Results: 'bg-gray-50',
    Fees: 'bg-yellow-50',
    Timetable: 'bg-blue-50',
    Holidays: 'bg-pink-50',
    Announcements: 'bg-red-50',
    Requests: 'bg-orange-50',
    'Faculty Feedback': 'bg-yellow-50',
    'Lesson Plan': 'bg-green-50',
    Home: 'bg-red-50',
    Academics: 'bg-purple-50',
    Exam: 'bg-pink-50',
    Facilities: 'bg-blue-50',
    Other: 'bg-slate-50',
    'Feedback for Faculty': 'bg-yellow-50',
    'Lodge Grievance': 'bg-orange-50'
  }

  return (
    <div>
      <div
        onClick={handleClick}
        className={`
          group flex items-center gap-3 cursor-pointer text-sm transition-all duration-200 mx-1 my-1 px-2 py-2 rounded-xl
          ${isActive ? 'bg-red-50 text-red-700 shadow-sm border border-red-50' : 'text-slate-600 hover:bg-red-50 hover:text-red-700'}
        `}
        style={{ paddingLeft: depth === 0 ? '8px' : `${(depth + 1) * 16}px` }}
      >
        {depth === 0 && (
          <div className={`w-10 h-10 flex items-center justify-center rounded-xl shadow-md border border-slate-50 flex-shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg ${isActive || isChildActive ? 'shadow-red-100 ring-1 ring-red-100' : ''} ${iconBg[item.label] || 'bg-white'}`}>
            <span className="text-xl">{icons[item.label] || item.label[0]}</span>
          </div>
        )}
        {depth > 0 && (
          <span className="text-slate-300 text-[10px] flex-shrink-0 mr-1">○</span>
        )}
        <span className={`flex-1 text-[13px] tracking-tight ${isActive || isChildActive ? 'text-blue-900' : ''}`}>{item.label}</span>
        {hasChildren && (
          <span className="text-slate-400 text-[10px] flex-shrink-0 transition-transform duration-200" style={{ transform: open ? 'rotate(90deg)' : 'none' }}>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" /></svg>
          </span>
        )}
      </div>
      {hasChildren && open && (
        <div className="bg-slate-50/50 rounded-lg mx-2 mb-1">
          {item.children.map((child, i) => (
            <MenuItem key={i} item={child} depth={depth + 1} onNavigate={onNavigate} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function Sidebar({ open, onClose }) {
  const { user } = useAuthStore()
  const items = user?.role === 'admin' ? adminMenuItems : studentMenuItems

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-3 border-b border-gray-100 flex items-center justify-between">
        <img src="/rku_logo.png" alt="RK University" className="h-10 object-contain mx-auto" />
        {onClose && (
          <button onClick={onClose} className="md:hidden text-gray-400 hover:text-gray-600 text-xl ml-2">✕</button>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 overflow-y-auto py-2">
        {items.map((item, i) => (
          <MenuItem key={i} item={item} depth={0} onNavigate={onClose} />
        ))}
      </nav>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-[240px] min-h-screen bg-white border-r border-gray-200 flex-col flex-shrink-0 shadow-sm">
        {sidebarContent}
      </div>

      {/* Mobile Overlay */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="sidebar-overlay" onClick={onClose} />
          <div className="relative w-64 bg-white h-full shadow-2xl slide-in z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  )
}
