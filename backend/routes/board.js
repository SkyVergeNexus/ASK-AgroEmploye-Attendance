const express = require('express');
const pool = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/auth');
const { notifyAdmins } = require('../helpers/notifications');
const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ============ PUBLIC: BOARD REGISTRATION ============
// ============ PUBLIC: BOARD REGISTRATION ============
router.post('/register', async (req, res) => {
  const { full_name, phone, email, gender } = req.body || {};

  try {
    if (typeof full_name !== 'string' || !full_name.trim()) {
      return res.status(400).json({ message: 'Full name is required' });
    }
    if (full_name.trim().length > 120) {
      return res.status(400).json({ message: 'Full name must be 120 characters or fewer' });
    }
    if (typeof phone !== 'string' || !phone.trim()) {
      return res.status(400).json({ message: 'Phone number is required' });
    }
    if (phone.trim().length > 30) {
      return res.status(400).json({ message: 'Phone number must be 30 characters or fewer' });
    }
    if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) {
      return res.status(400).json({ message: 'A valid email is required' });
    }
    if (email.trim().length > 160) {
      return res.status(400).json({ message: 'Email must be 160 characters or fewer' });
    }
    if (gender && !['male', 'female', 'other'].includes(gender)) {
      return res.status(400).json({ message: 'Invalid gender' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // NEW: reject duplicate check-in for the same email on the same day
    const [dupe] = await pool.query(
      `SELECT id FROM board_members
       WHERE LOWER(email) = ? AND DATE(created_at) = CURDATE()
       LIMIT 1`,
      [cleanEmail]
    );
    if (dupe.length) {
      return res.status(200).json({
        message: 'You have already signed in for today.',
        board_member_id: dupe[0].id,
        already_registered: true,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO board_members (full_name, phone, email, gender)
       VALUES (?, ?, ?, ?)`,
      [
        full_name.trim(),
        phone.trim(),
        cleanEmail,
        gender || null,
      ]
    );

    // Notify admins — same helper used by guest registration
    try {
      await notifyAdmins({
        type: 'board_checkin',
        title: 'Board member checked in',
        message: `${full_name.trim()} has signed in for the board meeting.`,
        targetPath: '/board',
      });
    } catch (notifyErr) {
      // Never fail registration just because notifications failed
      console.error('[board] notifyAdmins failed:', notifyErr.message);
    }

    res.status(201).json({
      message: 'Welcome. Your attendance has been recorded.',
      board_member_id: result.insertId,
      already_registered: false,
    });
  } catch (err) {
    console.error('[board] register:', err.message);
    res.status(500).json({ message: 'Registration failed. Please try again.' });
  }
});

// ============ ADMIN: LIST BOARD MEMBERS ============
router.get('/', verifyToken, isAdmin, async (req, res) => {
  const { from, to, search } = req.query;
  let sql = 'SELECT * FROM board_members WHERE 1 = 1';
  const params = [];

  if (from) { sql += ' AND DATE(created_at) >= ?'; params.push(from); }
  if (to)   { sql += ' AND DATE(created_at) <= ?'; params.push(to); }
  if (search) {
    sql += ' AND (full_name LIKE ? OR phone LIKE ? OR email LIKE ?)';
    const q = `%${search}%`;
    params.push(q, q, q);
  }
  sql += ' ORDER BY created_at DESC';

  try {
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('[board] list:', err.message);
    res.status(500).json({ message: 'Failed to load board members' });
  }
});

// ============ ADMIN: STATS ============
router.get('/stats', verifyToken, isAdmin, async (req, res) => {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) total FROM board_members');
    const [[{ today }]] = await pool.query(
      'SELECT COUNT(*) today FROM board_members WHERE DATE(created_at) = CURDATE()'
    );
    const [[{ week }]] = await pool.query(
      'SELECT COUNT(*) week FROM board_members WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    res.json({ total, today, week });
  } catch (err) {
    console.error('[board] stats:', err.message);
    res.status(500).json({ message: 'Failed to load stats' });
  }
});

// ============ ADMIN: DELETE ============
router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM board_members WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Board member not found' });
    }
    res.json({ message: 'Board member record deleted' });
  } catch (err) {
    console.error('[board] delete:', err.message);
    res.status(500).json({ message: 'Delete failed' });
  }
});

module.exports = router;