import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { login, register } from '../../services/authApi';
import { isValidEmail, validatePassword, sanitizeInput } from '../../utils/security';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [mode, setMode] = useState('login'); // login | register
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const isRegister = mode === 'register';

  const validateForm = () => {
    const errors = {};
    
    // Email validation
    const sanitizedEmail = sanitizeInput(email.trim());
    if (!sanitizedEmail) {
      errors.email = 'Email is required';
    } else if (!isValidEmail(sanitizedEmail)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    const sanitizedPassword = sanitizeInput(password);
    if (!sanitizedPassword) {
      errors.password = 'Password is required';
    } else if (isRegister) {
      const passwordValidation = validatePassword(sanitizedPassword);
      if (!passwordValidation.isValid) {
        errors.password = passwordValidation.message;
      }
    } else if (sanitizedPassword.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) {
      return;
    }
    
    setBusy(true);

    try {
      if (isRegister) {
        await register(email, password);
      }
      const result = await login(email, password);
      authLogin(result);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  const handleEmailChange = (e) => {
    const value = sanitizeInput(e.target.value);
    setEmail(value);
    if (fieldErrors.email) {
      setFieldErrors(prev => ({ ...prev, email: '' }));
    }
  };

  const handlePasswordChange = (e) => {
    const value = sanitizeInput(e.target.value);
    setPassword(value);
    if (fieldErrors.password) {
      setFieldErrors(prev => ({ ...prev, password: '' }));
    }
  };

  const onToggleMode = () => {
    setError('');
    setMode((m) => (m === 'login' ? 'register' : 'login'));
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-red-600 mb-2">AM<span className="text-white">Star</span></h1>
          <p className="text-gray-400 text-sm">Your Premium Streaming Experience</p>
        </div>
        
        <h2 className="auth-title">{isRegister ? 'Create account' : 'Welcome back'}</h2>
        <p className="auth-subtitle">
          {isRegister ? 'Register to continue to AMStar.' : 'Login to continue to AMStar.'}
        </p>

        {error ? <div className="auth-error">{error}</div> : null}

        <form className="auth-form" onSubmit={onSubmit}>
          <label className="auth-label" htmlFor="email">Email</label>
          <input
            id="email"
            className={`auth-input ${fieldErrors.email ? 'error' : ''}`}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={handleEmailChange}
            autoComplete="email"
            required
            disabled={busy}
            aria-invalid={!!fieldErrors.email}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
          {fieldErrors.email && (
            <span id="email-error" className="field-error">{fieldErrors.email}</span>
          )}

          <label className="auth-label" htmlFor="password">Password</label>
          <input
            id="password"
            className={`auth-input ${fieldErrors.password ? 'error' : ''}`}
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={handlePasswordChange}
            autoComplete={isRegister ? 'new-password' : 'current-password'}
            minLength={8}
            required
            disabled={busy}
            aria-invalid={!!fieldErrors.password}
            aria-describedby={fieldErrors.password ? 'password-error' : undefined}
          />
          {fieldErrors.password && (
            <span id="password-error" className="field-error">{fieldErrors.password}</span>
          )}
          
          {isRegister && (
            <div className="password-requirements">
              <p>Password must contain:</p>
              <ul>
                <li className={password.length >= 8 ? 'valid' : ''}>At least 8 characters</li>
                <li className={/[A-Z]/.test(password) ? 'valid' : ''}>One uppercase letter</li>
                <li className={/[a-z]/.test(password) ? 'valid' : ''}>One lowercase letter</li>
                <li className={/\d/.test(password) ? 'valid' : ''}>One number</li>
                <li className={/[@$!%*?&]/.test(password) ? 'valid' : ''}>One special character (@$!%*?&)</li>
              </ul>
            </div>
          )}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? 'Please wait...' : isRegister ? 'Register + Login' : 'Login'}
          </button>
        </form>

        <button className="auth-switch" type="button" onClick={onToggleMode} disabled={busy}>
          {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
        </button>
      </div>
    </div>
  );
};

export default Login;