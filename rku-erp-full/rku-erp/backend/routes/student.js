const express = require('express')
const router = express.Router()
const pool = require('../db')
const { authMiddleware } = require('../middleware/auth')

router.use(authMiddleware)

// Helper: get student by user_id
async function getStudent(userId) {
  const r = await pool.query('SELECT * FROM students WHERE user_id = $1', [userId])
  return r.rows[0]
}

// GET /api/student/profile
router.get('/profile', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Student not found' })
    res.json(student)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })

    // Attendance %
    const attResult = await pool.query(
      `SELECT COUNT(*) as total, SUM(CASE WHEN status = 'P' THEN 1 ELSE 0 END) as present
       FROM attendance WHERE student_id = $1`, [student.id]
    )
    const total = parseInt(attResult.rows[0].total) || 0
    const present = parseInt(attResult.rows[0].present) || 0
    const attPct = total > 0 ? Math.round((present / total) * 100) : 0

    // Fees total
    const feesResult = await pool.query(
      'SELECT COALESCE(SUM(paid_amount),0) as total FROM fees WHERE student_id = $1', [student.id]
    )

    // Announcements
    const annResult = await pool.query(
      'SELECT title, date FROM announcements ORDER BY created_at DESC LIMIT 5'
    )

    res.json({
      attendance_percent: attPct,
      fees_paid: feesResult.rows[0].total,
      semester: student.semester,
      pending_leaves: 0,
      announcements: annResult.rows.map(a => ({
        title: a.title,
        date: a.date ? new Date(a.date).toLocaleDateString('en-GB') : ''
      }))
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/fees
router.get('/fees', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })
    const result = await pool.query(
      'SELECT * FROM fees WHERE student_id = $1 ORDER BY pay_date DESC', [student.id]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/attendance
router.get('/attendance', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })

    // Monthly summary
    const monthlyResult = await pool.query(`
      SELECT TO_CHAR(date, 'Month YYYY') as month,
             COUNT(*) as total,
             SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) as present,
             SUM(CASE WHEN status='A' THEN 1 ELSE 0 END) as absent,
             ROUND(SUM(CASE WHEN status='P' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(*),0) * 100, 2) as percentage
      FROM attendance WHERE student_id = $1
      GROUP BY TO_CHAR(date, 'Month YYYY'), DATE_TRUNC('month', date)
      ORDER BY DATE_TRUNC('month', date)
    `, [student.id])

    // Lecture wise (recent 30 days grouped by subject)
    const lectureResult = await pool.query(`
      SELECT subject, date, status FROM attendance
      WHERE student_id = $1 ORDER BY date
    `, [student.id])

    const lectureMap = {}
    lectureResult.rows.forEach(row => {
      if (!lectureMap[row.subject]) lectureMap[row.subject] = { subject: row.subject, data: {} }
      const day = new Date(row.date).getDate()
      if (!lectureMap[row.subject].data[day]) lectureMap[row.subject].data[day] = {}
      lectureMap[row.subject].data[day].shift1 = row.status
    })

    res.json({
      student: {
        name: student.name,
        enrollment_no: student.enrollment_no,
        department: student.department,
        course: student.course,
        semester: student.semester,
        division: student.division,
        batch: student.batch,
        mobile: student.mobile,
        father_mobile: student.father_mobile,
        term_date: student.term_date
      },
      monthly: monthlyResult.rows.map(r => ({
        month: r.month?.trim(),
        total_arranged: r.total,
        remaining: 0,
        total: r.total,
        absent: r.absent,
        present: r.present,
        percentage: r.percentage
      })),
      lectures: Object.values(lectureMap)
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/attendance/monthly
router.get('/attendance/monthly', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })

    const monthlyResult = await pool.query(`
      SELECT strftime('%m - %Y', date) as month,
             COUNT(*) as total,
             SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) as present,
             SUM(CASE WHEN status='A' THEN 1 ELSE 0 END) as absent,
             ROUND(CAST(SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) AS REAL) / NULLIF(COUNT(*),0) * 100, 2) as percentage
      FROM attendance WHERE student_id = $1
      GROUP BY strftime('%m - %Y', date), strftime('%Y-%m-01', date)
      ORDER BY strftime('%Y-%m-01', date)
    `, [student.id])

    const courseResult = await pool.query(`
      SELECT subject as course,
             COUNT(*) as conducted,
             SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) as attended,
             SUM(CASE WHEN status='A' THEN 1 ELSE 0 END) as absents,
             ROUND(CAST(SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) AS REAL) / NULLIF(COUNT(*),0) * 100, 2) as percentage
      FROM attendance WHERE student_id = $1
      GROUP BY subject ORDER BY subject
    `, [student.id])

    res.json({
      student: { name: student.name, enrollment_no: student.enrollment_no, department: student.department, course: student.course, semester: student.semester, division: student.division, batch: student.batch, mobile: student.mobile, father_mobile: student.father_mobile, term_date: student.term_date },
      monthly: monthlyResult.rows.map(r => ({ month: r.month?.trim(), conducted: r.total, filled: r.total, remaining: 0, attended: r.present, absents: r.absent, percentage: r.percentage })),
      course_wise: courseResult.rows.map(r => ({ course: r.course, conducted: r.conducted, filled: r.conducted, remaining: 0, attended: r.attended, absents: r.absents, percentage: r.percentage }))
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/timetable
router.get('/timetable', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })

    const result = await pool.query(
      'SELECT * FROM timetable WHERE course = $1 AND semester = $2 AND division = $3 ORDER BY slot_start, day',
      [student.course, student.semester, student.division]
    )

    const grid = {}
    const subjectSet = {}
    const facultySet = {}

    result.rows.forEach(r => {
      const slotKey = r.slot_start
      if (!grid[slotKey]) grid[slotKey] = {}
      grid[slotKey][r.day.toUpperCase()] = { 
        subject: r.subject_short || r.subject, 
        location: r.location || 'Classroom',
        faculty: r.faculty_short
      }
      if (r.subject_short) subjectSet[r.subject_short] = r.subject
    })

    const slots = [
      { id: '08:00', start: '08:00 AM', end: '08:55 AM', is_recess: false },
      { id: '08:55', start: '08:55 AM', end: '09:45 AM', is_recess: false },
      { id: '09:45', start: '09:45 AM', end: '10:00 AM', is_recess: true, recess_minutes: 15 },
      { id: '10:00', start: '10:00 AM', end: '10:50 AM', is_recess: false },
      { id: '10:50', start: '10:50 AM', end: '11:40 AM', is_recess: false },
      { id: '11:40', start: '11:40 AM', end: '12:30 PM', is_recess: true, recess_minutes: 50 },
      { id: '12:30', start: '12:30 PM', end: '01:20 PM', is_recess: false },
      { id: '01:20', start: '01:20 PM', end: '02:10 PM', is_recess: false },
      { id: '02:10', start: '02:10 PM', end: '02:25 PM', is_recess: true, recess_minutes: 15 },
      { id: '02:25', start: '02:25 PM', end: '03:15 PM', is_recess: false },
      { id: '03:15', start: '03:15 PM', end: '04:05 PM', is_recess: false },
    ]

    res.json({
      dept: student.department,
      ay: '2025-2026',
      term_start: '23/12/2025',
      term_end: '17/04/2026',
      division: `${student.semester} DIVISION - ${student.division}`,
      slots,
      grid,
      subjects: Object.entries(subjectSet).map(([short, full]) => ({ short, full })),
      faculty: []
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/exam/results
router.get('/exam/results', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })

    const result = await pool.query(
      'SELECT * FROM results WHERE student_id = $1 ORDER BY semester, exam', [student.id]
    )

    // Group by semester + exam
    const grouped = {}
    result.rows.forEach(r => {
      const key = `${r.semester}||${r.exam}`
      if (!grouped[key]) grouped[key] = { semester: r.semester, exam: r.exam, subjects: [] }
      grouped[key].subjects.push({ code: r.course_code, name: r.course_name, obtained: r.obtained_marks, total: r.total_marks })
    })

    // Group by semester for display
    const semMap = {}
    Object.values(grouped).forEach(g => {
      if (!semMap[g.semester]) semMap[g.semester] = { name: g.semester, cie_groups: [] }
      semMap[g.semester].cie_groups.push({ name: g.exam, subjects: g.subjects })
    })

    const semesters = Object.values(semMap)
    // Return list format for table view
    const tableRows = [...new Set(result.rows.map(r => r.semester))].map(sem => ({
      enrollment_no: student.enrollment_no,
      name: student.name,
      program: student.course === 'BCA' ? 'BACHELOR OF COMPUTER APPLICATIONS' : student.course,
      semester: `SEMESTER - ${sem.replace('Sem-', '')}`,
      exam: `${student.course}/SEM-${sem.replace('Sem-', '')}/RGS/26`,
      exam_type: 'Regular',
      semesters: [semMap[sem]]
    }))

    res.json(tableRows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/holidays
router.get('/holidays', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM holidays ORDER BY from_date')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/faculty-list
router.get('/faculty-list', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM faculty ORDER BY name')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/announcements
router.get('/announcements', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM announcements ORDER BY date DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/other-details
router.get('/other-details', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })
    res.json([
      { particular: 'ID Card Issued', status: '-' },
      { particular: 'Canvas Login', status: student.username || 'mgauswami187' },
      { particular: 'Internet Login', status: '-' },
      { particular: 'Hostel', status: '-' },
      { particular: 'Academic Kit Issued', status: '-' },
      { particular: 'Hostel Kit Issued', status: '-' },
      { particular: 'Personal Email ID', status: student.email?.toUpperCase() || '-' },
      { particular: 'Library Barcode', status: 'STCABC240139' },
      { particular: 'Scholarship Type', status: '-' },
      { particular: 'Admission Category', status: '-' },
      { particular: 'Scholarship Amount', status: '-' },
    ])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/student/lesson-plan
router.get('/lesson-plan', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    if (!student) return res.status(404).json({ message: 'Not found' })
    const result = await pool.query(
      'SELECT * FROM lesson_plans WHERE course = $1 AND semester = $2 ORDER BY unit_no, id',
      [student.course, student.semester]
    )
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ACHIEVEMENTS
router.get('/achievements', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query('SELECT * FROM achievements WHERE student_id = $1 ORDER BY created_at DESC', [student.id])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/achievements', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { title, category, date, description } = req.body
    await pool.query(
      'INSERT INTO achievements (student_id, title, category, date, description) VALUES ($1,$2,$3,$4,$5)',
      [student.id, title, category, date, description]
    )
    res.json({ message: 'Achievement submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// LEAVE APPLICATIONS
router.get('/leave-applications', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query('SELECT * FROM leave_applications WHERE student_id = $1 ORDER BY created_at DESC', [student.id])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/leave', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { leave_type, from_date, to_date, reason } = req.body
    await pool.query(
      'INSERT INTO leave_applications (student_id, leave_type, from_date, to_date, reason) VALUES ($1,$2,$3,$4,$5)',
      [student.id, leave_type, from_date, to_date, reason]
    )
    res.json({ message: 'Leave application submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GRIEVANCES
router.get('/grievances', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query('SELECT * FROM grievances WHERE student_id = $1 ORDER BY created_at DESC', [student.id])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/grievance', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { subject, description, category, priority } = req.body
    await pool.query(
      'INSERT INTO grievances (student_id, subject, description, category, priority) VALUES ($1,$2,$3,$4,$5)',
      [student.id, subject, description, category, priority]
    )
    res.json({ message: 'Grievance submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// FACULTY FEEDBACK
router.post('/feedback', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { faculty_id, course_code, ratings, remarks } = req.body
    const avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length
    await pool.query(
      'INSERT INTO faculty_feedback (student_id, faculty_id, course_code, ratings, avg_rating, remarks) VALUES ($1,$2,$3,$4,$5,$6)',
      [student.id, faculty_id, course_code, JSON.stringify(ratings), avgRating, remarks]
    )
    res.json({ message: 'Feedback submitted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// TRANSPORT
router.get('/transport-requests', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query('SELECT * FROM transport_requests WHERE student_id = $1 ORDER BY created_at DESC', [student.id])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/transport', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { academic_year, route, boarding_point } = req.body
    await pool.query(
      'INSERT INTO transport_requests (student_id, academic_year, route, boarding_point, request_type) VALUES ($1,$2,$3,$4,$5)',
      [student.id, academic_year, route, boarding_point, 'New']
    )
    res.json({ message: 'Transport request submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/transport/change', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { academic_year, route, boarding_point, new_route, new_boarding_point, reason } = req.body
    await pool.query(
      'INSERT INTO transport_requests (student_id, academic_year, route, boarding_point, new_route, new_boarding_point, reason, request_type) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
      [student.id, academic_year, route, boarding_point, new_route, new_boarding_point, reason, 'Change']
    )
    res.json({ message: 'Change request submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/transport/cancel', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { academic_year, route, boarding_point, reason } = req.body
    await pool.query(
      'INSERT INTO transport_requests (student_id, academic_year, route, boarding_point, reason, request_type) VALUES ($1,$2,$3,$4,$5,$6)',
      [student.id, academic_year, route, boarding_point, reason, 'Cancel']
    )
    res.json({ message: 'Cancellation request submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// HOSTEL
router.get('/hostel-requests', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query('SELECT * FROM hostel_requests WHERE student_id = $1 ORDER BY created_at DESC', [student.id])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/hostel', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { academic_year, hostel_type, room_preference } = req.body
    await pool.query(
      'INSERT INTO hostel_requests (student_id, academic_year, hostel_type, room_preference) VALUES ($1,$2,$3,$4)',
      [student.id, academic_year, hostel_type, room_preference]
    )
    res.json({ message: 'Hostel request submitted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// EXAM MOCKS
router.get('/exam/timetable', async (req, res) => {
  res.json([
    { date: '2026-05-15', subject: 'Advanced Java', time: '10:00 AM - 01:00 PM', room: 'L-101' },
    { date: '2026-05-17', subject: 'Operating Systems', time: '10:00 AM - 01:00 PM', room: 'L-102' },
    { date: '2026-05-19', subject: 'WAD C#', time: '10:00 AM - 01:00 PM', room: 'L-101' },
  ])
})

router.get('/exam/hallticket', async (req, res) => {
  const student = await getStudent(req.user.id)
  res.json({
    student_name: student.name,
    enrollment_no: student.enrollment_no,
    course: student.course,
    semester: student.semester,
    exam_center: 'RK University Main Campus',
    photo_url: student.photo_url,
    subjects: [
      { code: 'BCA522', name: 'Advanced Java' },
      { code: 'BCA423', name: 'Operating Systems' },
      { code: 'BCA521', name: 'WAD C#' },
    ]
  })
})

router.get('/exam/form-status', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const result = await pool.query(
      'SELECT * FROM exam_forms WHERE student_id = $1 AND semester = $2',
      [student.id, student.semester]
    )
    
    // Determine dynamic fee based on course or semester, currently 1500
    const fee = 1500;
    
    // Determine session (e.g., Summer 2026 for Even semesters, Winter for Odd)
    const isEven = ['Sem-II', 'Sem-IV', 'Sem-VI', 'Sem-VIII'].includes(student.semester);
    const sessionName = isEven ? 'Summer 2026' : 'Winter 2025';

    res.json({ 
      status: 'Open', 
      deadline: '2026-05-10', 
      fee: fee, 
      paid: result.rows.length > 0,
      submission: result.rows[0] || null,
      student_semester: student.semester,
      student_course: student.course,
      exam_session: sessionName
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/exam/submit-form', async (req, res) => {
  try {
    const student = await getStudent(req.user.id)
    const { semester, fee } = req.body
    
    // Check if already submitted
    const check = await pool.query(
      'SELECT id FROM exam_forms WHERE student_id = $1 AND semester = $2',
      [student.id, semester]
    )
    if (check.rows.length > 0) return res.status(400).json({ message: 'Form already submitted' })

    await pool.query(
      'INSERT INTO exam_forms (student_id, semester, exam_session, fee_amount, payment_status) VALUES ($1, $2, $3, $4, $5)',
      [student.id, semester, 'Summer 2026', fee, 'Paid']
    )
    
    res.json({ message: 'Exam form submitted and fee paid successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
