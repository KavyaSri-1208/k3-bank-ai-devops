import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../services/api';

const roles: { id: Role; name: string; icon: string }[] = [
  { id: 'customer', name: 'Customer', icon: '👤' },
  { id: 'employee', name: 'Employee', icon: '💼' },
  { id: 'manager', name: 'Manager', icon: '👥' },
  { id: 'admin', name: 'Admin', icon: '🛡️' }
];

export default function Login({
  onRegister
}: {
  onRegister: () => void
}) {

  const { login } = useAuth();

  const [role, setRole] = useState<Role>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password, role);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Login failed'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">

      <div className="auth-brand">
        <div className="brand-logo">K3</div>
        <h1>K3 BANK</h1>
        <p>INTELLIGENT BANKING</p>

        <h2>Banking made smarter.</h2>

        <p>
          Experience intelligent banking with
          modern technology and AI-powered insights.
        </p>

        <div className="brand-features">
          <p>✓ Digital Banking</p>
          <p>✓ Role-Based Access</p>
          <p>✓ AI-Powered Insights</p>
          <p>✓ Intelligent Financial Management</p>
        </div>

        <small>
          K3 Bank | Synthetic Banking Demo
        </small>
      </div>

      <div className="auth-content">
        <div className="auth-card">

          <h1>Welcome back!</h1>
          <p className="subtitle">
            Select your portal to continue
          </p>

          <div className="role-grid">
            {roles.map(r => (
              <button
                key={r.id}
                type="button"
                className={
                  role === r.id
                    ? 'role-card active'
                    : 'role-card'
                }
                onClick={() => {
                  setRole(r.id);
                  setError('');
                }}
              >
                <span>{r.icon}</span>
                {r.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="username"
              required
            />

            <label>Password</label>

            <div className="password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              className="primary-button"
              type="submit"
              disabled={loading}
            >
              {loading
                ? 'Signing in...'
                : `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`
              }
            </button>

          </form>

          {role === 'customer' && (
            <p className="auth-footer">
              New to K3 Bank?{' '}
              <button
                className="text-button"
                onClick={onRegister}
              >
                Create an account
              </button>
            </p>
          )}

          <div className="security-note">
            🔒 K3 Bank Authentication
          </div>

        </div>
      </div>
    </div>
  );
}
