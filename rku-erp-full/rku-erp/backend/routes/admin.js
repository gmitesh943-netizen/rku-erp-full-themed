const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const pool = require('../db')
const { authMiddleware, adminOnly } = require('../middleware/auth')
const multer = require('multer')
const path = require('path')

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'))
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})
const upload = multer({ storage: storage })

router.use(authMiddleware, adminOnly)

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const [students, fees, courses, recent, announcements, grievances, feedback] = await Promise.all([
      pool.query('SELECT COUNT(*) as count FROM students'),
      pool.query('SELECT COALESCE(SUM(paid_amount),0) as total FROM fees'),
      pool.query('SELECT COUNT(DISTINCT course) as count FROM students'),
      pool.query('SELECT name, enrollment_no, course FROM students ORDER BY created_at DESC LIMIT 5'),
      pool.query('SELECT title, date FROM announcements ORDER BY created_at DESC LIMIT 3'),
      pool.query("SELECT COUNT(*) as count FROM grievances WHERE status = 'Open'"),
      pool.query('SELECT COUNT(*) as count FROM faculty_feedback'),
    ])

    const attResult = await pool.query(`
      SELECT ROUND(AVG(pct),2) as avg FROM (
        SELECT student_id,
          ROUND(CAST(SUM(CASE WHEN status='P' THEN 1 ELSE 0 END) AS REAL) / NULLIF(COUNT(*),0) * 100, 2) as pct
        FROM attendance GROUP BY student_id
      ) t
    `)

    res.json({
      total_students: parseInt(students.rows[0].count),
      fees_collected: fees.rows[0].total,
      active_courses: parseInt(courses.rows[0].count),
      avg_attendance: attResult.rows[0].avg || 0,
      open_grievances: parseInt(grievances.rows[0].count),
      total_feedback: parseInt(feedback.rows[0].count),
      recent_students: recent.rows,
      announcements: announcements.rows
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ── STUDENTS ──────────────────────────────────────────

// GET /api/admin/students
router.get('/students', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY name')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/admin/students/:id
router.get('/students/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT s.*, u.username FROM students s JOIN users u ON s.user_id = u.id WHERE s.id = $1', [req.params.id])
    if (result.rows.length === 0) return res.status(404).json({ message: 'Not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/admin/students
router.post('/students', upload.single('photo'), async (req, res) => {
  const { username, password, name, ...studentData } = req.body
  if (!username || !password || !name) return res.status(400).json({ message: 'Username, password and name required' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const hash = await bcrypt.hash(password, 10)
    const userResult = await client.query(
      'INSERT INTO users (username, password_hash, role, name) VALUES ($1, $2, $3, $4) RETURNING id',
      [username, hash, 'student', name]
    )
    const userId = userResult.rows[0].id

    const fields = ['user_id','name','enrollment_no','admission_no','father_name','mother_name','gender','dob','email','mobile','father_mobile','aadhar','blood_group','category','course','department','semester','division','batch','roll_no','admission_year','admission_type','apaar_id','address1','address2','city','state','country','pin_code','photo_url']
    
    let photoUrl = null;
    if (req.file) {
      photoUrl = `/uploads/${req.file.filename}`;
    }

    const values = [userId, name, ...fields.slice(2, -1).map(f => studentData[f] || null), photoUrl]
    const placeholders = values.map((_, i) => `$${i+1}`).join(',')

    await client.query(`INSERT INTO students (${fields.join(',')}) VALUES (${placeholders})`, values)
    await client.query('COMMIT')
    res.status(201).json({ message: 'Student created successfully' })
  } catch (err) {
    await client.query('ROLLBACK')
    if (err.code === '23505') return res.status(400).json({ message: 'Username or enrollment number already exists' })
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  } finally {
    client.release()
  }
})

// PUT /api/admin/students/:id
router.put('/students/:id', upload.single('photo'), async (req, res) => {
  const { password, username, ...data } = req.body
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    let updateQuery = `
      UPDATE students SET name=$1, enrollment_no=$2, admission_no=$3, father_name=$4, mother_name=$5,
        gender=$6, dob=$7, email=$8, mobile=$9, father_mobile=$10, aadhar=$11, blood_group=$12,
        category=$13, course=$14, department=$15, semester=$16, division=$17, batch=$18, roll_no=$19,
        admission_year=$20, admission_type=$21, apaar_id=$22, address1=$23, address2=$24,
        city=$25, state=$26, country=$27, pin_code=$28
    `
    const values = [data.name,data.enrollment_no,data.admission_no,data.father_name,data.mother_name,data.gender,data.dob||null,data.email,data.mobile,data.father_mobile,data.aadhar,data.blood_group,data.category,data.course,data.department,data.semester,data.division,data.batch,data.roll_no,data.admission_year,data.admission_type,data.apaar_id,data.address1,data.address2,data.city,data.state,data.country,data.pin_code]

    if (req.file) {
      updateQuery += `, photo_url=$29 WHERE id=$30`
      values.push(`/uploads/${req.file.filename}`, req.params.id)
    } else {
      updateQuery += ` WHERE id=$29`
      values.push(req.params.id)
    }

    await client.query(updateQuery, values)

    if (password) {
      const hash = await bcrypt.hash(password, 10)
      const student = await client.query('SELECT user_id FROM students WHERE id=$1', [req.params.id])
      await client.query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, student.rows[0].user_id])
    }
    await client.query('COMMIT')
    res.json({ message: 'Student updated' })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  } finally {
    client.release()
  }
})

// DELETE /api/admin/students/:id
router.delete('/students/:id', async (req, res) => {
  try {
    const student = await pool.query('SELECT user_id FROM students WHERE id=$1', [req.params.id])
    if (student.rows.length === 0) return res.status(404).json({ message: 'Not found' })
    await pool.query('DELETE FROM users WHERE id=$1', [student.rows[0].user_id])
    res.json({ message: 'Student deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── ATTENDANCE ────────────────────────────────────────

router.post('/attendance', async (req, res) => {
  const { date, subject, records } = req.body
  if (!date || !subject || !records?.length) return res.status(400).json({ message: 'Date, subject and records required' })
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const rec of records) {
      await client.query(`
        INSERT INTO attendance (student_id, date, subject, status) VALUES ($1,$2,$3,$4)
        ON CONFLICT (student_id, date, subject) DO UPDATE SET status=$4
      `, [rec.student_id, date, subject, rec.status])
    }
    await client.query('COMMIT')
    res.json({ message: 'Attendance saved' })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  } finally {
    client.release()
  }
})

// ── RESULTS ───────────────────────────────────────────

router.post('/results', async (req, res) => {
  const { student_id, semester, exam, subjects } = req.body
  if (!student_id || !semester || !subjects?.length) return res.status(400).json({ message: 'Required fields missing' })
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    for (const sub of subjects) {
      await client.query(
        'INSERT INTO results (student_id,semester,exam,course_code,course_name,obtained_marks,total_marks) VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [student_id, semester, exam, sub.code, sub.name, sub.obtained, sub.total]
      )
    }
    await client.query('COMMIT')
    res.json({ message: 'Results saved' })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  } finally {
    client.release()
  }
})

// ── FEES ──────────────────────────────────────────────

router.get('/fees/:studentId', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM fees WHERE student_id=$1 ORDER BY pay_date DESC', [req.params.studentId])
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/fees', async (req, res) => {
  const { student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status } = req.body
  if (!student_id || !paid_amount) return res.status(400).json({ message: 'student_id and paid_amount required' })
  try {
    await pool.query(
      'INSERT INTO fees (student_id,paid_amount,pay_type,account_head,pay_date,receipt_no,status) VALUES ($1,$2,$3,$4,$5,$6,$7)',
      [student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status || 'Success']
    )
    res.json({ message: 'Fee added' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── HOLIDAYS ──────────────────────────────────────────

router.get('/holidays', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM holidays ORDER BY from_date')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/holidays', async (req, res) => {
  const { name, from_date, to_date, description } = req.body
  try {
    await pool.query('INSERT INTO holidays (name,from_date,to_date,description) VALUES ($1,$2,$3,$4)', [name, from_date, to_date || from_date, description])
    res.json({ message: 'Holiday added' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/holidays/:id', async (req, res) => {
  const { name, from_date, to_date, description } = req.body
  try {
    await pool.query('UPDATE holidays SET name=$1,from_date=$2,to_date=$3,description=$4 WHERE id=$5', [name, from_date, to_date, description, req.params.id])
    res.json({ message: 'Holiday updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.delete('/holidays/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM holidays WHERE id=$1', [req.params.id])
    res.json({ message: 'Holiday deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── ANNOUNCEMENTS ─────────────────────────────────────

router.get('/announcements', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM announcements ORDER BY created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/announcements', async (req, res) => {
  const { title, content, date } = req.body
  try {
    await pool.query('INSERT INTO announcements (title,content,date) VALUES ($1,$2,$3)', [title, content, date])
    res.json({ message: 'Announcement added' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/announcements/:id', async (req, res) => {
  const { title, content, date } = req.body
  try {
    await pool.query('UPDATE announcements SET title=$1,content=$2,date=$3 WHERE id=$4', [title, content, date, req.params.id])
    res.json({ message: 'Announcement updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.delete('/announcements/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM announcements WHERE id=$1', [req.params.id])
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── TIMETABLE ─────────────────────────────────────────

router.get('/timetable', async (req, res) => {
  const { course, semester, division } = req.query
  try {
    let query = 'SELECT * FROM timetable'
    const values = []
    if (course && semester && division) {
      query += ' WHERE course=$1 AND semester=$2 AND division=$3'
      values.push(course, semester, division)
    }
    query += ' ORDER BY day, slot_start'
    const result = await pool.query(query, values)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/timetable', async (req, res) => {
  const { course, semester, division, slots } = req.body
  if (!course || !semester || !division) return res.status(400).json({ message: 'Course, semester, and division required' })
  
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    
    // Delete existing slots for this class
    await client.query(
      'DELETE FROM timetable WHERE course=$1 AND semester=$2 AND division=$3',
      [course, semester, division]
    )

    // Insert new slots
    if (slots && slots.length > 0) {
      for (const slot of slots) {
        await client.query(
          `INSERT INTO timetable 
          (course, semester, division, day, slot_start, slot_end, subject, subject_short, faculty_short, location, is_recess, recess_minutes) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            course, semester, division, 
            slot.day, slot.slot_start, slot.slot_end, 
            slot.subject, slot.subject_short, slot.faculty_short, 
            slot.location, slot.is_recess || false, slot.recess_minutes || null
          ]
        )
      }
    }

    await client.query('COMMIT')
    res.json({ message: 'Timetable saved successfully' })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  } finally {
    client.release()
  }
})

// ACHIEVEMENTS
router.get('/achievements', async (req, res) => {
  try {
    const result = await pool.query('SELECT a.*, s.name as student_name FROM achievements a JOIN students s ON a.student_id = s.id ORDER BY a.created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/achievements/:id', async (req, res) => {
  const { status } = req.body
  try {
    await pool.query('UPDATE achievements SET status = $1 WHERE id = $2', [status, req.params.id])
    res.json({ message: 'Achievement updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// LEAVE APPLICATIONS
router.get('/leave-applications', async (req, res) => {
  try {
    const result = await pool.query('SELECT l.*, s.name as student_name, s.enrollment_no FROM leave_applications l JOIN students s ON l.student_id = s.id ORDER BY l.created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/leave-applications/:id', async (req, res) => {
  const { status, admin_remarks } = req.body
  try {
    await pool.query('UPDATE leave_applications SET status = $1, admin_remarks = $2 WHERE id = $3', [status, admin_remarks, req.params.id])
    res.json({ message: 'Leave application updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// GRIEVANCES
router.get('/grievances', async (req, res) => {
  try {
    const result = await pool.query('SELECT g.*, s.name as student_name FROM grievances g JOIN students s ON g.student_id = s.id ORDER BY g.created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/grievances/:id', async (req, res) => {
  const { status, admin_reply } = req.body
  try {
    await pool.query('UPDATE grievances SET status = $1, admin_reply = $2 WHERE id = $3', [status, admin_reply, req.params.id])
    res.json({ message: 'Grievance updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// TRANSPORT
router.get('/transport-requests', async (req, res) => {
  try {
    const result = await pool.query('SELECT t.*, s.name as student_name, s.enrollment_no FROM transport_requests t JOIN students s ON t.student_id = s.id ORDER BY t.created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/transport-requests/:id', async (req, res) => {
  const { status } = req.body
  try {
    await pool.query('UPDATE transport_requests SET status = $1 WHERE id = $2', [status, req.params.id])
    res.json({ message: 'Transport request updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// HOSTEL
router.get('/hostel-requests', async (req, res) => {
  try {
    const result = await pool.query('SELECT h.*, s.name as student_name, s.enrollment_no FROM hostel_requests h JOIN students s ON h.student_id = s.id ORDER BY h.created_at DESC')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.put('/hostel-requests/:id', async (req, res) => {
  const { status } = req.body
  try {
    await pool.query('UPDATE hostel_requests SET status = $1 WHERE id = $2', [status, req.params.id])
    res.json({ message: 'Hostel request updated' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// FEEDBACK
router.get('/feedback', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT f.*, s.name as student_name, fac.name as faculty_name 
      FROM faculty_feedback f 
      JOIN students s ON f.student_id = s.id 
      JOIN faculty fac ON f.faculty_id = fac.id 
      ORDER BY f.created_at DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// LESSON PLAN
router.get('/lesson-plan', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM lesson_plans ORDER BY course, semester, unit_no')
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.post('/lesson-plan', async (req, res) => {
  const { course, semester, subject, unit_no, topic, status } = req.body
  try {
    await pool.query(
      'INSERT INTO lesson_plans (course, semester, subject, unit_no, topic, status) VALUES ($1,$2,$3,$4,$5,$6)',
      [course, semester, subject, unit_no, topic, status || 'Planned']
    )
    res.json({ message: 'Lesson plan added' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// EXAM FORMS
router.get('/exam-forms', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ef.*, s.name as student_name, s.enrollment_no, s.course, s.department
      FROM exam_forms ef
      JOIN students s ON ef.student_id = s.id
      ORDER BY ef.submission_date DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
