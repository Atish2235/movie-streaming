import { secureRequest, loginRateLimiter, registerRateLimiter, sanitizeInput, setAccessToken, setRefreshToken, getRefreshToken, getAccessToken } from '../utils/security.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const parseJson = async (response) => {
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const err = new Error(data.message || `Request failed (${response.status})`);
    err.status = response.status;
    throw err;
  }

  return data;
};

export const register = async (email, password) => {
  registerRateLimiter(); // Rate limiting
  
  const sanitizedEmail = sanitizeInput(email.toLowerCase().trim());
  const sanitizedPassword = sanitizeInput(password);
  
  const response = await secureRequest(`${API_URL}/api/auth/register`, {
    method: 'POST',
    body: JSON.stringify({ email: sanitizedEmail, password: sanitizedPassword }),
  });

  return parseJson(response);
};

export const login = async (email, password) => {
  loginRateLimiter(); // Rate limiting
  
  const sanitizedEmail = sanitizeInput(email.toLowerCase().trim());
  const sanitizedPassword = sanitizeInput(password);
  
  const response = await secureRequest(`${API_URL}/api/auth/login`, {
    method: 'POST',
    body: JSON.stringify({ email: sanitizedEmail, password: sanitizedPassword }),
  });

  const data = await parseJson(response);

  if (data.accessToken) setAccessToken(data.accessToken);
  if (data.refreshToken) setRefreshToken(data.refreshToken);

  return data;
};

export const refresh = async () => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error('No refresh token');
  }

  const response = await secureRequest(`${API_URL}/api/auth/refresh`, {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  });

  const data = await parseJson(response);

  if (data.accessToken) setAccessToken(data.accessToken);
  if (data.refreshToken) setRefreshToken(data.refreshToken);

  return data;
};

export const me = async () => {
  try {
    const response = await secureRequest(`${API_URL}/api/auth/me`, {
      method: 'GET',
    });
    return parseJson(response);
  } catch (err) {
    if (err.status === 401 && getAccessToken()) {
      await refresh();
      const retry = await secureRequest(`${API_URL}/api/auth/me`, {
        method: 'GET',
      });
      return parseJson(retry);
    }
    throw err;
  }
};

export const logout = async () => {
  const response = await secureRequest(`${API_URL}/api/auth/logout`, {
    method: 'POST',
  });

  setAccessToken(null);
  setRefreshToken(null);

  if (!response.ok && response.status !== 204) {
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }
    throw new Error(data.message || 'Logout failed');
  }
};