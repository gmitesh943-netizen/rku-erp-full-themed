const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const nodemailer = require('nodemailer')
const { authMiddleware } = require('../middleware/auth')

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ message: 'Username and password required' })

  const trimmedUsername = username.trim()

  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [trimmedUsername])
    if (result.rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' })

    const user = result.rows[0]
    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' })

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'rku_secret',
      { expiresIn: '7d' }
    )

    res.json({
      token,
      user: { id: user.id, username: user.username, role: user.role, name: user.name }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ message: 'Username is required' });

  const trimmedUsername = username.trim();

  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [trimmedUsername]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const user = result.rows[0];
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60000); // 10 minutes expiry

    // Save OTP to DB
    await pool.query(
      'UPDATE users SET reset_otp = $1, reset_otp_expiry = $2 WHERE id = $3',
      [otp, expiry, user.id]
    );

    // Send Email (or log if no credentials)
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      let emailAddress = '';
      if (user.role === 'student') {
        const studentResult = await pool.query('SELECT email FROM students WHERE user_id = $1', [user.id]);
        if (studentResult.rows.length > 0) emailAddress = studentResult.rows[0].email;
      }

      if (emailAddress) {
        await transporter.sendMail({
          from: process.env.EMAIL_USER,
          to: emailAddress,
          subject: 'Password Reset OTP - RKU ERP',
          text: `Your OTP for password reset is: ${otp}. It will expire in 10 minutes.`
        });
        console.log(`OTP sent to ${emailAddress}`);
      } else {
         console.log(`Could not find email for user ${username}. OTP is: ${otp}`);
      }
    } else {
      console.log(`\n================================`);
      console.log(`🔐 OTP for ${username}: ${otp}`);
      console.log(`================================\n`);
    }

    res.json({ message: 'OTP sent successfully' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  const { username, otp, newPassword } = req.body;
  if (!username || !otp || !newPassword) return res.status(400).json({ message: 'All fields required' });

  const trimmedUsername = username.trim();

  try {
    const result = await pool.query('SELECT * FROM users WHERE username = $1', [trimmedUsername]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const user = result.rows[0];

    // Check OTP validity
    if (user.reset_otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (new Date() > new Date(user.reset_otp_expiry)) return res.status(400).json({ message: 'OTP expired' });

    // Hash new password and update
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);

    await pool.query(
      'UPDATE users SET password_hash = $1, reset_otp = NULL, reset_otp_expiry = NULL WHERE id = $2',
      [hash, user.id]
    );

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/change-password
router.post('/change-password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ message: 'All fields required' });

  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const user = result.rows[0];
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) return res.status(401).json({ message: 'Incorrect current password' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(newPassword, salt);

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, user.id]);

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router
