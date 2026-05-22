import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import useAuthStore from './store/authStore'

// Auth
import LoginPage from './pages/LoginPage'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'

// Student Pages
import StudentHome from './pages/student/StudentHome'
import ProfilePage from './pages/student/ProfilePage'
import FeesPage from './pages/student/FeesPage'
import AttendancePage from './pages/student/AttendancePage'
import MonthlyAttendancePage from './pages/student/MonthlyAttendancePage'
import TimetablePage from './pages/student/TimetablePage'
import ExamTimetablePage from './pages/student/ExamTimetablePage'
import HallTicketPage from './pages/student/HallTicketPage'
import ExamFormPage from './pages/student/ExamFormPage'
import ResultPage from './pages/student/ResultPage'
import HolidaysPage from './pages/student/HolidaysPage'
import FeedbackPage from './pages/student/FeedbackPage'
import HostelPage from './pages/student/HostelPage'
import GrievancePage from './pages/student/GrievancePage'
import OtherDetailsPage from './pages/student/OtherDetailsPage'
import AnnouncementsPage from './pages/student/AnnouncementsPage'
import TransportPage from './pages/student/TransportPage'
import TransportChangePage from './pages/student/TransportChangePage'
import TransportCancelPage from './pages/student/TransportCancelPage'
import LeaveApplicationPage from './pages/student/LeaveApplicationPage'
import MentorAnnouncementPage from './pages/student/MentorAnnouncementPage'
import LessonPlanPage from './pages/student/LessonPlanPage'
import AchievementPage from './pages/student/AchievementPage'

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageStudents from './pages/admin/ManageStudents'
import AddEditStudent from './pages/admin/AddEditStudent'
import AdminAttendance from './pages/admin/AdminAttendance'
import AdminResults from './pages/admin/AdminResults'
import AdminFees from './pages/admin/AdminFees'
import AdminTimetable from './pages/admin/AdminTimetable'
import AdminHolidays from './pages/admin/AdminHolidays'
import AdminAnnouncements from './pages/admin/AdminAnnouncements'
import ManageAchievements from './pages/admin/ManageAchievements'
import ManageGrievances from './pages/admin/ManageGrievances'
import ManageLeaves from './pages/admin/ManageLeaves'
import ManageTransport from './pages/admin/ManageTransport'
import ManageHostel from './pages/admin/ManageHostel'
import ManageFeedback from './pages/admin/ManageFeedback'
import ManageLessonPlan from './pages/admin/ManageLessonPlan'
import ManageExamForms from './pages/admin/ManageExamForms'

// Protected Route
function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useAuthStore()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to={user?.role === 'admin' ? '/admin' : '/student'} replace />
  return children
}

export default function App() {
  const { initUser } = useAuthStore()
  useEffect(() => { initUser() }, [])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Student Routes */}
        <Route path="/student" element={<ProtectedRoute role="student"><StudentHome /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute role="student"><ProfilePage /></ProtectedRoute>} />
        <Route path="/student/fees" element={<ProtectedRoute role="student"><FeesPage /></ProtectedRoute>} />
        <Route path="/student/attendance/lecture" element={<ProtectedRoute role="student"><AttendancePage /></ProtectedRoute>} />
        <Route path="/student/attendance/monthly" element={<ProtectedRoute role="student"><MonthlyAttendancePage /></ProtectedRoute>} />
        <Route path="/student/timetable" element={<ProtectedRoute role="student"><TimetablePage /></ProtectedRoute>} />
        <Route path="/student/exam/timetable" element={<ProtectedRoute role="student"><ExamTimetablePage /></ProtectedRoute>} />
        <Route path="/student/exam/hallticket" element={<ProtectedRoute role="student"><HallTicketPage /></ProtectedRoute>} />
        <Route path="/student/exam/form" element={<ProtectedRoute role="student"><ExamFormPage /></ProtectedRoute>} />
        <Route path="/student/exam/result" element={<ProtectedRoute role="student"><ResultPage /></ProtectedRoute>} />
        <Route path="/student/internal-result" element={<ProtectedRoute role="student"><ResultPage /></ProtectedRoute>} />
        <Route path="/student/holidays" element={<ProtectedRoute role="student"><HolidaysPage /></ProtectedRoute>} />
        <Route path="/student/announcements" element={<ProtectedRoute role="student"><AnnouncementsPage /></ProtectedRoute>} />
        <Route path="/student/feedback" element={<ProtectedRoute role="student"><FeedbackPage /></ProtectedRoute>} />
        <Route path="/student/hostel" element={<ProtectedRoute role="student"><HostelPage /></ProtectedRoute>} />
        <Route path="/student/transport" element={<ProtectedRoute role="student"><TransportPage /></ProtectedRoute>} />
        <Route path="/student/transport/change" element={<ProtectedRoute role="student"><TransportChangePage /></ProtectedRoute>} />
        <Route path="/student/transport/cancel" element={<ProtectedRoute role="student"><TransportCancelPage /></ProtectedRoute>} />
        <Route path="/student/grievance" element={<ProtectedRoute role="student"><GrievancePage /></ProtectedRoute>} />
        <Route path="/student/other-details" element={<ProtectedRoute role="student"><OtherDetailsPage /></ProtectedRoute>} />
        <Route path="/student/leave" element={<ProtectedRoute role="student"><LeaveApplicationPage /></ProtectedRoute>} />
        <Route path="/student/mentor" element={<ProtectedRoute role="student"><MentorAnnouncementPage /></ProtectedRoute>} />
        <Route path="/student/lessonplan" element={<ProtectedRoute role="student"><LessonPlanPage /></ProtectedRoute>} />
        <Route path="/student/achievement" element={<ProtectedRoute role="student"><AchievementPage /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute role="admin"><ManageStudents /></ProtectedRoute>} />
        <Route path="/admin/students/add" element={<ProtectedRoute role="admin"><AddEditStudent /></ProtectedRoute>} />
        <Route path="/admin/students/edit/:id" element={<ProtectedRoute role="admin"><AddEditStudent /></ProtectedRoute>} />
        <Route path="/admin/attendance" element={<ProtectedRoute role="admin"><AdminAttendance /></ProtectedRoute>} />
        <Route path="/admin/results" element={<ProtectedRoute role="admin"><AdminResults /></ProtectedRoute>} />
        <Route path="/admin/fees" element={<ProtectedRoute role="admin"><AdminFees /></ProtectedRoute>} />
        <Route path="/admin/timetable" element={<ProtectedRoute role="admin"><AdminTimetable /></ProtectedRoute>} />
        <Route path="/admin/holidays" element={<ProtectedRoute role="admin"><AdminHolidays /></ProtectedRoute>} />
        <Route path="/admin/announcements" element={<ProtectedRoute role="admin"><AdminAnnouncements /></ProtectedRoute>} />
        <Route path="/admin/achievements" element={<ProtectedRoute role="admin"><ManageAchievements /></ProtectedRoute>} />
        <Route path="/admin/grievances" element={<ProtectedRoute role="admin"><ManageGrievances /></ProtectedRoute>} />
        <Route path="/admin/leaves" element={<ProtectedRoute role="admin"><ManageLeaves /></ProtectedRoute>} />
        <Route path="/admin/transport" element={<ProtectedRoute role="admin"><ManageTransport /></ProtectedRoute>} />
        <Route path="/admin/hostel" element={<ProtectedRoute role="admin"><ManageHostel /></ProtectedRoute>} />
        <Route path="/admin/feedback" element={<ProtectedRoute role="admin"><ManageFeedback /></ProtectedRoute>} />
        <Route path="/admin/lesson-plan" element={<ProtectedRoute role="admin"><ManageLessonPlan /></ProtectedRoute>} />
        <Route path="/admin/exam-forms" element={<ProtectedRoute role="admin"><ManageExamForms /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
