import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Prefer server/.env, then fallback to project root .env
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const toInt = (v, d) => {
  const n = Number.parseInt(v ?? '', 10);
  return Number.isFinite(n) ? n : d;
};

export const config = {
  PORT: toInt(process.env.PORT, 4000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  SESSION_SECRET: process.env.SESSION_SECRET || '',

  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: toInt(process.env.DB_PORT, 3306),
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'wrldflix_auth',

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || '',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || '',
  JWT_ISSUER: process.env.JWT_ISSUER || 'wrldflix-auth',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || 'wrldflix-web',
  ACCESS_TOKEN_MINUTES: toInt(process.env.ACCESS_TOKEN_MINUTES, 15),
  REFRESH_TOKEN_DAYS: toInt(process.env.REFRESH_TOKEN_DAYS, 7),

  SEED_USER_EMAIL: process.env.SEED_USER_EMAIL || '',
  SEED_USER_PASSWORD: process.env.SEED_USER_PASSWORD || '',

  AWS_COGNITO_USER_POOL_ID: process.env.AWS_COGNITO_USER_POOL_ID || '',
  AWS_COGNITO_CLIENT_ID: process.env.AWS_COGNITO_CLIENT_ID || '',
  AWS_COGNITO_TOKEN_USE: process.env.AWS_COGNITO_TOKEN_USE || 'access',
};

if (!config.JWT_ACCESS_SECRET || !config.JWT_REFRESH_SECRET) {
  throw new Error('Missing JWT secrets in server/.env');
}