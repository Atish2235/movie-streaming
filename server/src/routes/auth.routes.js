import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { getPool } from '../db/db.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRegistration, validateLogin, handleValidationErrors } from '../middleware/validation.js';
import { csrfProtection } from '../middleware/csrf.js';
import { authLimiter } from '../middleware/rateLimit.js';
import {
  clearAuthCookies,
  getRefreshExpiryDate,
  hashToken,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/tokens.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again later.' },
});

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const sanitizeUser = (row) => ({ id: row.id, email: row.email, role: row.role });

router.post('/register', 
  authLimiter,
  csrfProtection,
  validateRegistration,
  handleValidationErrors,
  async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const pool = getPool();
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.query(
      'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, 1)',
      [email, passwordHash, 'user']
    );

    return res.status(201).json({
      user: { id: result.insertId, email, role: 'user' },
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', 
  authLimiter,
  csrfProtection,
  validateLogin,
  handleValidationErrors,
  async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];
    if (!user.is_active) {
      return res.status(403).json({ message: 'Account disabled' });
    }

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const payload = { sub: String(user.id), email: user.email, role: user.role };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [user.id, hashToken(refreshToken), getRefreshExpiryDate()]
    );

    setAuthCookies(res, accessToken, refreshToken);
    return res.status(200).json({ user: sanitizeUser(user), accessToken, refreshToken });
  } catch (error) {
    return next(error);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken || req.cookies?.refresh_token || '';
    if (!refreshToken) {
      return res.status(401).json({ message: 'Missing refresh token' });
    }

    let tokenPayload;
    try {
      tokenPayload = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const pool = getPool();
    const tokenHash = hashToken(refreshToken);

    const [rows] = await pool.query(
      `SELECT rt.id AS refresh_id, u.id, u.email, u.role, u.is_active
       FROM refresh_tokens rt
       JOIN users u ON u.id = rt.user_id
       WHERE rt.token_hash = ? AND rt.revoked_at IS NULL AND rt.expires_at > NOW()
       LIMIT 1`,
      [tokenHash]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Refresh token not recognized' });
    }

    const user = rows[0];
    if (!user.is_active || String(user.id) !== String(tokenPayload.sub)) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    await pool.query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = ?', [user.refresh_id]);

    const payload = { sub: String(user.id), email: user.email, role: user.role };
    const nextAccess = signAccessToken(payload);
    const nextRefresh = signRefreshToken(payload);

    await pool.query(
      'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
      [user.id, hashToken(nextRefresh), getRefreshExpiryDate()]
    );

    setAuthCookies(res, nextAccess, nextRefresh);
    return res.status(200).json({ user: sanitizeUser(user), accessToken: nextAccess, refreshToken: nextRefresh });
  } catch (error) {
    return next(error);
  }
});

router.post('/logout', csrfProtection, async (req, res, next) => {
  try {
    // Clear session
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
        return res.status(500).json({ message: 'Logout failed' });
      }

      // Clear all cookies with proper domain and path
      res.clearCookie('sessionId', { 
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });
      res.clearCookie('csrf-token', { 
        path: '/',
        httpOnly: false,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });
      res.clearCookie('access_token', {
        path: '/',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });
      res.clearCookie('refresh_token', {
        path: '/api/auth',
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
      });

      return res.status(204).send();
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    if (req.user?.source === 'aws') {
      return res.status(200).json({
        user: {
          id: req.user.sub,
          email: req.user.email || '',
          role: req.user.role || 'user',
          source: 'aws',
        },
      });
    }

    const userId = Number(req.user?.sub);
    if (!Number.isFinite(userId)) {
      return res.status(401).json({ message: 'Invalid token user' });
    }

    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, email, role, is_active FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ message: 'User not found' });
    }

    return res.status(200).json({ user: sanitizeUser(rows[0]) });
  } catch (error) {
    return next(error);
  }
});

export default router;