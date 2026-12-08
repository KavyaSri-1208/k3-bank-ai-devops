import React, { useState } from 'react';
import { register } from '../../services/api';

export default function Register({
  onLogin
}: {
  onLogin: () => void
}) {

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {

    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);

    try {
      await register({
        full_name: fullName,
        email,
        phone,
        password
      });

      setSuccess(true);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed'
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

        <h2>Your journey starts here.</h2>

        <p>
          Create your digital demo savings account
          and experience intelligent banking.
        </p>

        <div className="brand-features">
          <p>✓ Easy Registration</p>
          <p>✓ Digital Savings Account</p>
          <p>✓ Zero Initial Balance</p>
          <p>✓ Modern Banking Dashboard</p>
        </div>

        <small>
          K3 Bank | Synthetic Banking Demo
        </small>

      </div>

      <div className="auth-content">

        <div className="auth-card">

          {success ? (
            <div className="registration-success">

              <h1>Account Created!</h1>

              <p>
                Welcome to K3 Bank.
                Your demo savings account has
                been created successfully.
              </p>

              <button
                className="primary-button"
                onClick={onLogin}
              >
                Continue to Login
              </button>

            </div>
          ) : (
            <>
              <h1>Create an account</h1>

              <p className="subtitle">
                Join K3 Bank today
              </p>

              <form onSubmit={handleSubmit}>

                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                />

                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                />

                <label>Mobile Number</label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={e =>
                    setPhone(
                      e.target.value.replace(/\D/g, '')
                    )
                  }
                  maxLength={10}
                  required
                />

                <label>Password</label>

                <div className="password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={128}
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

                <label>Confirm Password</label>
                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={e =>
                    setConfirmPassword(e.target.value)
                  }
                  autoComplete="new-password"
                  required
                />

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
                    ? 'Creating account...'
                    : 'Create Account'}
                </button>

              </form>

              <p className="auth-footer">
                Already have an account?{' '}
                <button
                  className="text-button"
                  onClick={onLogin}
                >
                  Sign in
                </button>
              </p>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
