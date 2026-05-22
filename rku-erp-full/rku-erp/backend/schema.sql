-- ============================================
-- RKU ERP Database Schema
-- Run this in PostgreSQL to setup the database
-- ============================================

-- Create database (run this separately if needed):
-- CREATE DATABASE rku_erp;

-- Drop tables if exist (for fresh setup)
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS attendance CASCADE;
DROP TABLE IF EXISTS results CASCADE;
DROP TABLE IF EXISTS fees CASCADE;
DROP TABLE IF EXISTS timetable_slots CASCADE;
DROP TABLE IF EXISTS timetable CASCADE;
DROP TABLE IF EXISTS holidays CASCADE;
DROP TABLE IF EXISTS faculty CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student',
  name VARCHAR(200) NOT NULL,
  reset_otp VARCHAR(10),
  reset_otp_expiry TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- STUDENTS TABLE
-- ============================================
CREATE TABLE students (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  enrollment_no VARCHAR(50) UNIQUE,
  admission_no VARCHAR(50),
  name VARCHAR(200) NOT NULL,
  father_name VARCHAR(200),
  mother_name VARCHAR(200),
  gender VARCHAR(10) DEFAULT 'Male',
  dob DATE,
  email VARCHAR(200),
  mobile VARCHAR(15),
  father_mobile VARCHAR(15),
  aadhar VARCHAR(20),
  blood_group VARCHAR(5),
  category VARCHAR(10),
  course VARCHAR(100) DEFAULT 'BCA',
  department VARCHAR(100) DEFAULT 'Computer Science',
  semester VARCHAR(20) DEFAULT 'Sem-I',
  division VARCHAR(5),
  batch VARCHAR(20),
  roll_no VARCHAR(20),
  admission_year VARCHAR(10),
  admission_type VARCHAR(50),
  apaar_id VARCHAR(50),
  address1 TEXT,
  address2 TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  country VARCHAR(100) DEFAULT 'INDIA',
  pin_code VARCHAR(10),
  term_date VARCHAR(50),
  photo_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- FEES TABLE
-- ============================================
CREATE TABLE fees (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  paid_amount NUMERIC(10,2) NOT NULL,
  pay_type VARCHAR(20) DEFAULT 'CASH',
  account_head VARCHAR(100),
  pay_date DATE,
  receipt_no VARCHAR(50),
  cheque_no VARCHAR(50),
  bank_name VARCHAR(100),
  cheque_collect_date DATE,
  cheque_due_date DATE,
  status VARCHAR(20) DEFAULT 'Success',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- ATTENDANCE TABLE
-- ============================================
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  subject VARCHAR(200),
  status VARCHAR(5) DEFAULT 'P',
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(student_id, date, subject)
);

-- ============================================
-- RESULTS TABLE
-- ============================================
CREATE TABLE results (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  semester VARCHAR(20),
  exam VARCHAR(50),
  course_code VARCHAR(20),
  course_name VARCHAR(200),
  obtained_marks NUMERIC(5,1),
  total_marks NUMERIC(5,1) DEFAULT 20,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- HOLIDAYS TABLE
-- ============================================
CREATE TABLE holidays (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  from_date DATE,
  to_date DATE,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- ANNOUNCEMENTS TABLE
-- ============================================
CREATE TABLE announcements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(300) NOT NULL,
  content TEXT,
  date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- FACULTY TABLE
-- ============================================
CREATE TABLE faculty (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  short_name VARCHAR(10),
  department VARCHAR(100),
  email VARCHAR(200),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TIMETABLE TABLE
-- ============================================
CREATE TABLE timetable (
  id SERIAL PRIMARY KEY,
  course VARCHAR(100),
  semester VARCHAR(20),
  division VARCHAR(5),
  day VARCHAR(20),
  slot_start VARCHAR(10),
  slot_end VARCHAR(10),
  subject VARCHAR(200),
  subject_short VARCHAR(50),
  faculty_short VARCHAR(10),
  location VARCHAR(100),
  is_recess BOOLEAN DEFAULT FALSE,
  recess_minutes INTEGER,
  academic_year VARCHAR(20),
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- SEED DATA
-- ============================================

-- Admin user (password: admin123)
INSERT INTO users (username, password_hash, role, name) VALUES
('admin', '$2b$10$apWlUeG1Y5EmZcbDuYnXrew6IDT//u1m3TyojVCtPvsw3VRvf95vm', 'admin', 'Administrator');

-- Student user (password: student123)
INSERT INTO users (username, password_hash, role, name) VALUES
('student1', '$2b$10$s.NV428KWi9NJi5Qr1P7T./oarByWbaWg3qHhNZF13PPeIeqqEnC6', 'student', 'GAUSWAMI MITESHGIRI HARSHADGIRI');

-- Student data
INSERT INTO students (user_id, enrollment_no, admission_no, name, father_name, mother_name, gender, dob, email, mobile, father_mobile, aadhar, blood_group, category, course, department, semester, division, batch, roll_no, admission_year, admission_type, apaar_id, address1, address2, city, state, country, pin_code, term_date)
SELECT id, '24FOTCA11116', '24251101140087', 'GAUSWAMI MITESHGIRI HARSHADGIRI', 'HARSHADGIRI', 'MANJUBEN', 'Male', '2005-05-10', 'mgauswami187@rku.ac.in', '8780102206', '7046972758', '423170450130', 'NA', 'OBC/OBC', 'BCA', 'Computer Science', 'Sem-IV', 'D', '4BCAD1', '14', '2024', 'RGU ADMISSION', '3705.00000000', '363, MANPATHIYAPARA, PIOCATVA, SARUN, BOTAD', '363, MANPATHIYAPARA, PIOCATVA, SARUN, BOTAD', 'BOTAD', 'GUJARAT', 'INDIA', '364710'
FROM users WHERE username = 'student1';

-- Fees seed data
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 27500.00, 'CASH', 'TUITION FEE', '2025-12-29', '24671', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 3000.00, 'CASH', 'UNIVERSITY & EXAM FEE', '2025-12-29', '24669', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 27500.00, 'CASH', 'TUITION FEE', '2025-07-14', '9185', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 3000.00, 'CASH', 'UNIVERSITY & EXAM FEE', '2025-07-14', '9184', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 27500.00, 'CASH', 'TUITION FEE', '2025-01-09', '24631', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 3000.00, 'CASH', 'UNIVERSITY & EXAM FEE', '2025-01-09', '24630', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 27500.00, 'CASH', 'TUITION FEE', '2024-07-01', '5465', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO fees (student_id, paid_amount, pay_type, account_head, pay_date, receipt_no, status)
SELECT s.id, 13500.00, 'CASH', 'UNIVERSITY & EXAM FEE', '2024-05-15', '639', 'Success' FROM students s WHERE s.enrollment_no = '24FOTCA11116';

-- Attendance seed data
INSERT INTO attendance (student_id, date, subject, status)
SELECT s.id, '2026-04-03', 'Advanced Java', 'P' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO attendance (student_id, date, subject, status)
SELECT s.id, '2026-04-03', 'OS', 'P' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO attendance (student_id, date, subject, status)
SELECT s.id, '2026-04-04', 'Advanced Java', 'A' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO attendance (student_id, date, subject, status)
SELECT s.id, '2026-04-06', 'Advanced Java', 'S' FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO attendance (student_id, date, subject, status)
SELECT s.id, '2026-04-07', 'WAD C#', 'S' FROM students s WHERE s.enrollment_no = '24FOTCA11116';

-- Results seed data
INSERT INTO results (student_id, semester, exam, course_code, course_name, obtained_marks, total_marks)
SELECT s.id, 'Sem-IV', 'CIE-1 (2025-2026)', 'BCA419', 'WEB DEVELOPMENT FRAMEWORK', 20.0, 20.0 FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO results (student_id, semester, exam, course_code, course_name, obtained_marks, total_marks)
SELECT s.id, 'Sem-IV', 'CIE-1 (2025-2026)', 'BCA423', 'OPERATING SYSTEMS', 18.0, 20.0 FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO results (student_id, semester, exam, course_code, course_name, obtained_marks, total_marks)
SELECT s.id, 'Sem-IV', 'CIE-1 (2025-2026)', 'BCA521', 'WINDOWS APPLICATION DEVELOPMENT USING C#', 17.0, 20.0 FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO results (student_id, semester, exam, course_code, course_name, obtained_marks, total_marks)
SELECT s.id, 'Sem-IV', 'CIE-1 (2025-2026)', 'BCA522', 'ADVANCED JAVA', 19.0, 20.0 FROM students s WHERE s.enrollment_no = '24FOTCA11116';
INSERT INTO results (student_id, semester, exam, course_code, course_name, obtained_marks, total_marks)
SELECT s.id, 'Sem-IV', 'CIE-1 (2025-2026)', 'ESL005', 'ENGLISH AS A SECOND LANGUAGE-III', 17.0, 20.0 FROM students s WHERE s.enrollment_no = '24FOTCA11116';

-- Holidays seed data
INSERT INTO holidays (name, from_date, to_date, description) VALUES
('Makar Sankranti', '2026-01-14', '2026-01-14', 'Makar Sankranti'),
('3rd Saturday Holiday', '2026-01-24', '2026-01-24', '3rd Saturday Holiday as per RKU Holiday Circular'),
('Republic Day', '2026-01-26', '2026-01-26', 'Republic Day'),
('Student Galore - 2026', '2026-02-02', '2026-02-07', 'Student Galore - 2026'),
('Mahashivratri', '2026-02-15', '2026-02-15', 'Mahashivratri'),
('3rd Saturday Holiday', '2026-02-21', '2026-02-21', '3rd Saturday Holiday as per RKU Holiday Circular'),
('Holi 2nd Day - Dhuleti', '2026-03-04', '2026-03-04', 'Holi 2nd Day - Dhuleti'),
('Ramzan-Eid', '2026-03-21', '2026-03-21', 'Ramzan-Eid'),
('Shree Ram Navami', '2026-03-26', '2026-03-26', 'Shree Ram Navami'),
('Dr. Babasaheb Ambedkar''s Jayanti', '2026-04-14', '2026-04-14', 'Dr. Babasaheb Ambedkar''s Jayanti'),
('Independence Day', '2026-08-15', '2026-08-15', 'Independence Day'),
('Raksha Bandhan', '2026-08-28', '2026-08-28', 'Raksha Bandhan'),
('Janmashtami', '2026-08-29', '2026-09-06', 'Janmashtami Vacation'),
('Gandhi Jayanti', '2026-10-02', '2026-10-02', 'Gandhi Jayanti'),
('Dussehra', '2026-10-20', '2026-10-20', 'Dussehra'),
('Diwali', '2026-11-04', '2026-11-17', 'Diwali Vacation'),
('Christmas', '2026-12-25', '2026-12-25', 'Christmas');

-- Announcements seed data
INSERT INTO announcements (title, content, date) VALUES
('Exam Schedule Released', 'The end semester examination schedule for Sem-IV has been released. Please check the exam portal for details.', '2026-04-25'),
('Fee Payment Reminder', 'Last date for fee payment is 30th April 2026. Please pay before the due date to avoid late fees.', '2026-04-20'),
('Holiday Notice - Dr. Ambedkar Jayanti', 'The college will remain closed on 14th April 2026 on account of Dr. Babasaheb Ambedkar Jayanti.', '2026-04-10');

-- Faculty seed data
INSERT INTO faculty (name, short_name, department) VALUES
('ALPA KARSHANBHAI MAKVANA', 'AKM', 'Computer Science'),
('DIPTI HITENDRAKUMAR ANANT', 'DHA', 'Computer Science'),
('DIPESH JANAKBHAI BHUNDIYA', 'DJB', 'Computer Science'),
('HOMERA A DURANI', 'HAD', 'Computer Science'),
('JATIN SURESHBHAI AGRAVAT', 'JSA', 'Computer Science'),
('NEHA RAJESHBHAI CHAUHAN', 'NRC', 'Computer Science'),
('PARESH JAYANTILAL TANNA', 'PJT', 'Computer Science'),
('PARVEZ YUSUFBHAI BELIM', 'PYB', 'Computer Science'),
('TWINKAL DINESHBHAI SOLANKI', 'TDS', 'Computer Science'),
('CHARMI MAHESHBHAI MAGDANI', 'CMM', 'Computer Science'),
('DHAVAL BHARATBHAI LAL', 'DBL', 'Computer Science'),
('JEEL ATULBHAI GODHANI', 'JAG', 'Computer Science'),
('KEYUR NATVARLAL DHANAK', 'KND', 'Computer Science'),
('KIRAN SUHEL SHAH', 'KSS', 'Computer Science'),
('MANISH JITENDRABHAI VANKANI', 'MJV', 'Computer Science'),
('NEHA ARVINDBHAI SUTARIYA', 'NAS', 'Computer Science'),
('PARITA PARTH TIMBADIYA', 'PPT', 'Computer Science'),
('YASH JAMANBHAI RAMOLIYA', 'YJR', 'Computer Science'),
('ARATI PRAVINBHAI KAKDIYA', 'APK', 'Computer Science');
-- ============================================
-- ACHIEVEMENTS TABLE
-- ============================================
CREATE TABLE achievements (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  category VARCHAR(50),
  date DATE,
  description TEXT,
  certificate_url VARCHAR(255),
  status VARCHAR(20) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- GRIEVANCES TABLE
-- ============================================
CREATE TABLE grievances (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  subject VARCHAR(300) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  priority VARCHAR(20) DEFAULT 'Medium',
  status VARCHAR(20) DEFAULT 'Open',
  admin_reply TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- LEAVE APPLICATIONS TABLE
-- ============================================
CREATE TABLE leave_applications (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  leave_type VARCHAR(50),
  from_date DATE,
  to_date DATE,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'Pending',
  admin_remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- LESSON PLANS TABLE
-- ============================================
CREATE TABLE lesson_plans (
  id SERIAL PRIMARY KEY,
  course VARCHAR(100),
  semester VARCHAR(20),
  subject VARCHAR(200),
  unit_no INTEGER,
  topic VARCHAR(300),
  status VARCHAR(20) DEFAULT 'Planned',
  completion_date DATE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- FACULTY FEEDBACK TABLE
-- ============================================
CREATE TABLE faculty_feedback (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  faculty_id INTEGER REFERENCES faculty(id) ON DELETE CASCADE,
  course_code VARCHAR(20),
  ratings JSONB,
  avg_rating NUMERIC(3,2),
  remarks TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- HOSTEL REQUESTS TABLE
-- ============================================
CREATE TABLE hostel_requests (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  academic_year VARCHAR(20),
  hostel_type VARCHAR(50),
  room_preference VARCHAR(50),
  status VARCHAR(20) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- EXAM FORMS TABLE
-- ============================================
CREATE TABLE exam_forms (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  semester VARCHAR(20),
  exam_session VARCHAR(50),
  fee_amount NUMERIC(10,2),
  payment_status VARCHAR(20),
  submission_date TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- TRANSPORT REQUESTS TABLE
-- ============================================
CREATE TABLE transport_requests (
  id SERIAL PRIMARY KEY,
  student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
  academic_year VARCHAR(20),
  route VARCHAR(100),
  boarding_point VARCHAR(100),
  request_type VARCHAR(20) DEFAULT 'New', -- New, Change, Cancel
  new_route VARCHAR(100),
  new_boarding_point VARCHAR(100),
  reason TEXT,
  status VARCHAR(20) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- SEED DATA (Additional)
-- ============================================

INSERT INTO lesson_plans (course, semester, subject, unit_no, topic, status) VALUES
('BCA', 'Sem-IV', 'Advanced Java', 1, 'Java Generics', 'Completed'),
('BCA', 'Sem-IV', 'Advanced Java', 1, 'Reflection API', 'Completed'),
('BCA', 'Sem-IV', 'Advanced Java', 2, 'Networking with Java', 'Planned'),
('BCA', 'Sem-IV', 'WAD C#', 1, 'Introduction to .NET Framework', 'Completed'),
('BCA', 'Sem-IV', 'WAD C#', 1, 'C# Language Basics', 'Completed');
