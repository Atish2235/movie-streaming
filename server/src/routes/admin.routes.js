import { Router } from 'express';
import { requireAdmin } from '../middleware/rbac.js';
import { getPool } from '../db/db.js';
import { csrfProtection } from '../middleware/csrf.js';

const router = Router();

// Get all users (admin only)
router.get('/users', 
  requireAdmin,
  csrfProtection,
  async (req, res, next) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, email, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    
    res.status(200).json({ users: rows });
  } catch (error) {
    next(error);
  }
});

// Update user role (admin only)
router.put('/users/:id/role',
  requireAdmin,
  csrfProtection,
  async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const pool = getPool();
    const [result] = await pool.query(
      'UPDATE users SET role = ? WHERE id = ?',
      [role, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json({ message: 'User role updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Toggle user active status (admin only)
router.put('/users/:id/status',
  requireAdmin,
  csrfProtection,
  async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    
    const pool = getPool();
    const [result] = await pool.query(
      'UPDATE users SET is_active = ? WHERE id = ?',
      [is_active, id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.status(200).json({ message: 'User status updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Get system stats (admin only)
router.get('/stats',
  requireAdmin,
  async (req, res, next) => {
  try {
    const pool = getPool();
    
    const [userStats] = await pool.query('SELECT COUNT(*) as total_users FROM users');
    const [activeUsers] = await pool.query('SELECT COUNT(*) as active_users FROM users WHERE is_active = 1');
    const [adminUsers] = await pool.query('SELECT COUNT(*) as admin_users FROM users WHERE role = "admin"');
    const [recentUsers] = await pool.query(
      'SELECT COUNT(*) as recent_users FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    
    res.status(200).json({
      stats: {
        total_users: userStats[0].total_users,
        active_users: activeUsers[0].active_users,
        admin_users: adminUsers[0].admin_users,
        recent_users: recentUsers[0].recent_users
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
