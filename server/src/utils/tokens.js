import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

const accessExpiresIn = `${config.ACCESS_TOKEN_MINUTES}m`;
const refreshExpiresIn = `${config.REFRESH_TOKEN_DAYS}d`;

const verifyOptions = {
  issuer: config.JWT_ISSUER,
  audience: config.JWT_AUDIENCE,
};

const cookieBase = {
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: 'lax',
};

export const signAccessToken = (payload) =>
  jwt.sign(payload, config.JWT_ACCESS_SECRET, {
    ...verifyOptions,
    expiresIn: accessExpiresIn,
  });

export const signRefreshToken = (payload) =>
  jwt.sign(payload, config.JWT_REFRESH_SECRET, {
    ...verifyOptions,
    expiresIn: refreshExpiresIn,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, config.JWT_ACCESS_SECRET, verifyOptions);

export const verifyRefreshToken = (token) =>
  jwt.verify(token, config.JWT_REFRESH_SECRET, verifyOptions);

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const getRefreshExpiryDate = () =>
  new Date(Date.now() + config.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);

export const setAuthCookies = (res, accessToken, refreshToken) => {
  res.cookie('access_token', accessToken, {
    ...cookieBase,
    path: '/',
    maxAge: config.ACCESS_TOKEN_MINUTES * 60 * 1000,
  });

  res.cookie('refresh_token', refreshToken, {
    ...cookieBase,
    path: '/api/auth',
    maxAge: config.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
  });
};

export const clearAuthCookies = (res) => {
  res.clearCookie('access_token', { ...cookieBase, path: '/' });
  res.clearCookie('refresh_token', { ...cookieBase, path: '/api/auth' });
};