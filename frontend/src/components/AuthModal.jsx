import React, { useState, useEffect } from 'react';
import axios from 'axios';

const getAuthBaseUrl = () => {
  const envUrl = process.env.REACT_APP_API_URL;
  if (!envUrl) return '/api/auth';
  const clean = envUrl.replace(/\/$/, '').replace(/\/api\/posts$/, '');
  return clean.endsWith('/api/auth') ? clean : `${clean}/api/auth`;
};

const AUTH_API_URL = getAuthBaseUrl();

function AuthModal({ isOpen, initialMode = 'login', onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setShowPassword(false);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      setIsSubmitting(true);
      const endpoint = mode === 'login' ? `${AUTH_API_URL}/login` : `${AUTH_API_URL}/register`;
      const payload =
        mode === 'login'
          ? { email: email.trim(), password }
          : { name: name.trim(), email: email.trim(), password };

      const response = await axios.post(endpoint, payload);
      const { token, user } = response.data;

      setName('');
      setEmail('');
      setPassword('');
      onAuthSuccess(user, token, mode);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (mode === 'login' ? 'Unable to sign in. Please check your credentials.' : 'Unable to create account.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop-simple"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="modal-box-simple auth-modal-box">
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close authentication modal"
        >
          <i className="bi bi-x-lg"></i>
        </button>

        <div className="text-center mb-4">
          <div className="brand-icon mx-auto mb-3" style={{ width: '44px', height: '44px', fontSize: '1.25rem' }}>
            <i className="bi bi-journal-richtext"></i>
          </div>
          <h4 id="auth-modal-title" className="fw-bold text-dark mb-1 auth-heading">
            {mode === 'login' ? 'Welcome back' : 'Create your account'}
          </h4>
          <p className="text-muted small mb-0">
            {mode === 'login'
              ? 'Sign in to publish, edit, and manage your blog posts'
              : 'Join Blog Post Manager to start sharing your stories'}
          </p>
        </div>

        <div className="auth-tabs mb-4" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => switchMode('login')}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => switchMode('register')}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="auth-error-banner mb-3" role="alert">
            <i className="bi bi-exclamation-circle-fill flex-shrink-0"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'register' && (
            <div className="mb-3">
              <label className="form-label-simple" htmlFor="auth-name">
                Full Name
              </label>
              <div className="input-icon-wrapper">
                <i className="bi bi-person input-leading-icon"></i>
                <input
                  id="auth-name"
                  type="text"
                  className="form-control-simple input-with-icon"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>
            </div>
          )}

          <div className="mb-3">
            <label className="form-label-simple" htmlFor="auth-email">
              Email Address
            </label>
            <div className="input-icon-wrapper">
              <i className="bi bi-envelope input-leading-icon"></i>
              <input
                id="auth-email"
                type="email"
                className="form-control-simple input-with-icon"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <label className="form-label-simple mb-0" htmlFor="auth-password">
                Password
              </label>
              {mode === 'register' && (
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                  Min. 6 characters
                </span>
              )}
            </div>
            <div className="input-icon-wrapper">
              <i className="bi bi-lock input-leading-icon"></i>
              <input
                id="auth-password"
                type={showPassword ? 'text' : 'password'}
                className="form-control-simple input-with-icon input-with-trailing"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                required
              />
              <button
                type="button"
                className="input-trailing-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary-simple w-100 py-2.5"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="spinner-border spinner-border-sm" role="status"></span>
                <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
              </>
            ) : mode === 'login' ? (
              <>
                <span>Sign In</span>
                <i className="bi bi-arrow-right"></i>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <i className="bi bi-arrow-right"></i>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-4 pt-3 border-top">
          <span className="text-muted small">
            {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button
            type="button"
            className="btn-link-inline"
            onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login' ? 'Create one' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
