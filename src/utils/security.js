// Frontend security utilities

// Get access token from localStorage
export const getAccessToken = () => {
  return localStorage.getItem('access_token') || null;
};

// Set access token in localStorage
export const setAccessToken = (token) => {
  if (token) {
    localStorage.setItem('access_token', token);
  } else {
    localStorage.removeItem('access_token');
  }
};

// Get refresh token from localStorage
export const getRefreshToken = () => {
  return localStorage.getItem('refresh_token') || null;
};

// Set refresh token in localStorage
export const setRefreshToken = (token) => {
  if (token) {
    localStorage.setItem('refresh_token', token);
  } else {
    localStorage.removeItem('refresh_token');
  }
};

// Get CSRF token from cookies
export const getCSRFToken = () => {
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'csrf-token') {
      return decodeURIComponent(value);
    }
  }
  return null;
};

// Sanitize user input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential XSS
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+\s*=/gi, ''); // Remove event handlers
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Strong password validation
export const validatePassword = (password) => {
  const minLength = 8;
  const maxLength = 128;
  
  if (password.length < minLength || password.length > maxLength) {
    return {
      isValid: false,
      message: `Password must be between ${minLength} and ${maxLength} characters`
    };
  }
  
  // Check for at least one uppercase, one lowercase, one number, and one special character
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&]/.test(password);
  
  if (!hasUppercase || !hasLowercase || !hasNumber || !hasSpecial) {
    return {
      isValid: false,
      message: 'Password must contain uppercase, lowercase, number, and special character (@$!%*?&)'
    };
  }
  
  return { isValid: true };
};

// Secure API request wrapper
export const secureRequest = async (url, options = {}) => {
  const accessToken = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    'X-CSRF-Token': getCSRFToken(),
    ...options.headers,
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const secureOptions = {
    ...options,
    headers,
    credentials: 'include',
  };
  
  // Sanitize request body if present
  if (secureOptions.body && typeof secureOptions.body === 'string') {
    try {
      const parsed = JSON.parse(secureOptions.body);
      const sanitized = sanitizeObject(parsed);
      secureOptions.body = JSON.stringify(sanitized);
    } catch (e) {
      // If parsing fails, assume it's already sanitized
    }
  }
  
  const response = await fetch(url, secureOptions);
  
  // Handle CSRF errors
  if (response.status === 403) {
    const error = await response.json();
    if (error.message?.includes('CSRF')) {
      // Clear cookies and redirect to login instead of refreshing
      document.cookie.split(";").forEach(c => {
        document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
      });
      window.location.href = '/login';
      throw new Error('CSRF token expired, please login again');
    }
  }
  
  return response;
};

// Recursively sanitize object
export const sanitizeObject = (obj) => {
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return sanitizeInput(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }
  
  if (typeof obj === 'object') {
    const sanitized = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        sanitized[key] = sanitizeObject(obj[key]);
      }
    }
    return sanitized;
  }
  
  return obj;
};

// Rate limiting for frontend actions
export const createRateLimiter = (maxCalls, timeWindow) => {
  const calls = [];
  
  return () => {
    const now = Date.now();
    const windowStart = now - timeWindow;
    
    // Remove old calls outside the time window
    while (calls.length > 0 && calls[0] < windowStart) {
      calls.shift();
    }
    
    if (calls.length >= maxCalls) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    
    calls.push(now);
  };
};

// Predefined rate limiters
export const loginRateLimiter = createRateLimiter(5, 15 * 60 * 1000); // 5 calls per 15 minutes
export const registerRateLimiter = createRateLimiter(3, 60 * 60 * 1000); // 3 calls per hour
