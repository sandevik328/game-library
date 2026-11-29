import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiError } from '../api/api';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  function validate() {
    const found: Record<string, string> = {};
    if (name.trim().length < 2) found.name = 'Name must be at least 2 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) found.email = 'Please enter a valid email address';

    if (password.length < 8) found.password = 'Password must be at least 8 characters';
    else if (new TextEncoder().encode(password).length > 72) found.password = 'Password is too long';
    else if (!/\p{L}/u.test(password) || !/\d/.test(password)) found.password = 'Password must contain at least one letter and one number';
    if (confirmPassword !== password) found.confirmPassword = 'Passwords do not match';
    return found;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage('');

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fieldErrors);
        setMessage(err.message);
      } else {
        setMessage('Something went wrong. Please try again.');
      }
      setSubmitting(false);
    }
  }

  const invalid = (field: string) => (errors[field] ? 'is-invalid' : '');
  const errorText = (field: string) => (errors[field] ? <div className="invalid-feedback">{errors[field]}</div> : null);

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <img src="/favicon.svg" alt="" width="56" height="56" className="mb-3" />
          <h1 className="h3 mb-1">Create your account</h1>
          <p className="text-secondary mb-0">Start tracking your games</p>
        </div>

        {message && Object.keys(errors).length === 0 && <div className="alert alert-danger py-2">{message}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="name" className="form-label">
              Name
            </label>
            <input id="name" className={`form-control ${invalid('name')}`} autoComplete="name" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
            {errorText('name')}
          </div>

          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input id="email" type="email" className={`form-control ${invalid('email')}`} autoComplete="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} />
            {errorText('email')}
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input id="password" type="password" className={`form-control ${invalid('password')}`} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {errorText('password') ?? <div className="form-text">At least 8 characters, with a letter and a number.</div>}
          </div>

          <div className="mb-4">
            <label htmlFor="confirmPassword" className="form-label">
              Confirm password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={`form-control ${invalid('confirmPassword')}`}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {errorText('confirmPassword')}
          </div>

          <button type="submit" className="btn btn-accent w-100" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="text-center text-secondary mt-4 mb-0">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}
