import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function LoginPage() {
  const { customer, token, role: currentRole, login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Invalid credentials.');
        return;
      }

      const authToken = data.token;
      const userObj = data.customer || data.user || { email: email.trim() };
      const userRole = data.role || userObj.role || 'customer';

      login({
        customer: userObj,
        token: authToken,
        role: userRole,
      });

      navigate(userRole === 'agent' ? '/agent' : '/my-parcels');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (token) {
    return (
      <section className="page-container">
        <div className="card auth-card">
          <h1>Welcome back</h1>
          <p className="subtitle">
            Signed in as <strong>{customer?.email}</strong> with role{' '}
            <span className="role-badge">{currentRole}</span>.
          </p>
          <div className="button-row">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate('/book')}
            >
              Book a Parcel
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/my-parcels')}
            >
              View My Parcels
            </button>
            <button type="button" className="btn btn-outline" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page-container">
      <div className="card auth-card">
        <h1>SwiftParcel Login</h1>
        <p className="subtitle">
          Sign in to book shipments, track deliveries, or manage parcel status.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </section>
  );
}
