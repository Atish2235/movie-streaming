import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import { config } from '../config.js';

let pool;

export const getPool = () => {
  if (!pool) throw new Error('Database not initialized');
  return pool;
};

const createDatabaseIfMissing = async () => {
  const connection = await mysql.createConnection({
    host: config.DB_HOST,
    port: config.DB_PORT,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    multipleStatements: true,
  });

  const safeDbName = config.DB_NAME.replace(/`/g, '');
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await connection.end();
};

const runSchema = async () => {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schemaSql);
};

const seedUserIfNeeded = async () => {
  const email = config.SEED_USER_EMAIL.trim().toLowerCase();
  const password = config.SEED_USER_PASSWORD;

  if (!email || !password) return;

  const [rows] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
  if (rows.length) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(
    'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, 1)',
    [email, passwordHash, 'admin']
  );

  console.log(`Seeded admin user: ${email}`);
};

export const initDb = async () => {
  await createDatabaseIfMissing();

  pool = mysql.createPool({
    host: config.DB_HOST,
    port: config.DB_PORT,
    user: config.DB_USER,
    password: config.DB_PASSWORD,
    database: config.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
  });

  await runSchema();
  await seedUserIfNeeded();
};