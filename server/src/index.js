import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { config } from './config.js';
import { initDb } from './db/db.js';
import authRoutes from './routes/auth.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { securityHeaders, xssProtection, sanitizeInput } from './middleware/security.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { setCSRFToken } from './middleware/csrf.js';

const app = express();
const allowedOrigins = config.FRONTEND_ORIGIN.split(',')
  .map((x) => x.trim())
  .filter(Boolean);

app.use(helmet());
app.use(securityHeaders);
app.use(xssProtection);
app.use(sanitizeInput);

app.use(session({
  name: 'sessionId',
  secret: config.SESSION_SECRET || 'fallback-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: [
      'Content-Security-Policy',
      'X-Frame-Options',
      'X-Content-Type-Options',
      'X-XSS-Protection',
      'Strict-Transport-Security',
      'Referrer-Policy',
      'Permissions-Policy',
      'X-RateLimit-Limit',
      'X-RateLimit-Remaining',
      'X-RateLimit-Reset',
    ],
  })
);

app.use(apiLimiter);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

app.use(setCSRFToken);

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = Number.isInteger(err?.statusCode) ? err.statusCode : 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  res.status(status).json({ message });
});

initDb()
  .then(() => {
    app.listen(config.PORT, () => {
      console.log(`Auth API running on http://localhost:${config.PORT}`);
    });
  })
  .catch((err) => {
    console.error('Startup failed:', err);
    process.exit(1);
  });