# RK University ERP Clone

A full-stack University ERP system built with **React.js + Tailwind CSS** (frontend) and **Node.js + Express + PostgreSQL** (backend).

---

## 📁 Project Structure

```
rku-erp/
├── frontend/          # React.js + Tailwind CSS
│   └── src/
│       ├── pages/
│       │   ├── student/   # Student portal pages
│       │   └── admin/     # Admin panel pages
│       ├── components/
│       │   └── layout/    # Sidebar, Header, Layouts
│       ├── store/         # Zustand state management
│       └── api/           # Axios API helper
└── backend/           # Node.js + Express
    ├── routes/        # auth.js, student.js, admin.js
    ├── middleware/    # JWT auth middleware
    ├── db.js          # PostgreSQL connection
    ├── server.js      # Main Express server
    └── schema.sql     # Database schema + seed data
```

---

## ⚙️ Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- npm

---

## 🚀 Setup Instructions

### Step 1: Setup PostgreSQL Database

1. Open **pgAdmin** or **psql** terminal
2. Create a new database:
   ```sql
   CREATE DATABASE rku_erp;
   ```
3. Connect to the database and run the schema file:
   ```
   psql -U postgres -d rku_erp -f backend/schema.sql
   ```
   OR copy-paste contents of `backend/schema.sql` into pgAdmin Query Tool and run.

---

### Step 2: Configure Backend

1. Open `backend/.env` and update your PostgreSQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=rku_erp
   DB_USER=postgres
   DB_PASSWORD=your_password_here
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

3. Start the backend server:
   ```bash
   npm run dev
   ```
   Backend will run at: **http://localhost:5000**

---

### Step 3: Start Frontend

1. Open a new terminal:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend will run at: **http://localhost:5173**

---

## 🔐 Demo Login Credentials

| Role    | Username  | Password    |
|---------|-----------|-------------|
| Student | student1  | student123  |
| Admin   | admin     | admin123    |

---

## 📱 Student Portal Pages

| Page | Route |
|------|-------|
| Home / Dashboard | `/student` |
| Profile | `/student/profile` |
| Fee Details | `/student/fees` |
| Lecture wise Attendance | `/student/attendance/lecture` |
| Month & Subject wise Attendance | `/student/attendance/monthly` |
| Academic Timetable | `/student/timetable` |
| Exam Result | `/student/exam/result` |
| Holiday List | `/student/holidays` |
| Feedback for Faculty | `/student/feedback` |
| Hostel Request | `/student/hostel` |
| Lodge Grievance | `/student/grievance` |
| Other Details | `/student/other-details` |

## 🔧 Admin Panel Pages

| Page | Route |
|------|-------|
| Dashboard | `/admin` |
| Manage Students (Add/Edit/Delete) | `/admin/students` |
| Update Attendance | `/admin/attendance` |
| Post Results | `/admin/results` |
| Manage Fees | `/admin/fees` |
| Manage Holidays | `/admin/holidays` |
| Announcements | `/admin/announcements` |

---

## 🎨 Design Details

- **Color Scheme**: Purple-to-Cyan gradient header (`#6B21A8` → `#06B6D4`)
- **Sidebar**: White with collapsible menu items
- **Tables**: Purple header (`table-header` class)
- **Status badges**: Green `Success` badges for fees
- **Attendance**: Color-coded P (green), A (red), H (yellow), S (purple)

---

## 🔌 API Endpoints

### Auth
- `POST /api/auth/login`

### Student (requires JWT)
- `GET /api/student/profile`
- `GET /api/student/dashboard`
- `GET /api/student/fees`
- `GET /api/student/attendance`
- `GET /api/student/attendance/monthly`
- `GET /api/student/timetable`
- `GET /api/student/exam/results`
- `GET /api/student/holidays`
- `GET /api/student/faculty-list`
- `GET /api/student/other-details`

### Admin (requires JWT + admin role)
- `GET/POST /api/admin/students`
- `GET/PUT/DELETE /api/admin/students/:id`
- `POST /api/admin/attendance`
- `POST /api/admin/results`
- `GET/POST /api/admin/fees`
- `GET/POST/PUT/DELETE /api/admin/holidays`
- `GET/POST/PUT/DELETE /api/admin/announcements`

---

## 🏫 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js 18, Vite, Tailwind CSS 3 |
| Routing | react-router-dom v6 |
| State | Zustand |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Auth | JWT (jsonwebtoken) |
| Password | bcryptjs |
| Database | PostgreSQL 14+ |
| DB Driver | node-postgres (pg) |

---

## ⚠️ Troubleshooting

**CORS Error?**
Make sure backend is running on port 5000 and frontend on 5173.

**DB Connection Failed?**
Check `.env` credentials match your PostgreSQL setup.

**Password hash mismatch?**
Re-run the schema.sql — it uses pre-computed bcrypt hashes for demo users.

---

*2026 © RK University ERP Clone*
