import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, 'admin');
      navigate('/admin');
    } catch (err) {
      setError(err.response?.status === 401 ? 'Invalid email or password.' : errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column justify-content-between"
      style={{
        background:
          'radial-gradient(circle at 80% 18%, rgba(16, 185, 129, 0.16) 0%, transparent 42%), radial-gradient(circle at 18% 82%, rgba(37, 99, 235, 0.2) 0%, transparent 45%), linear-gradient(145deg, #0B1F33 0%, #102A43 65%, #133554 100%)',
      }}
    >
      {/* Top Bar */}
      <header className="py-3 border-bottom border-white border-opacity-10">
        <div className="container d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{
                width: '36px',
                height: '36px',
                background: 'linear-gradient(135deg, #2563EB 0%, #10B981 100%)',
                color: '#FFFFFF',
              }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <span className="fw-bold fs-5 text-white">
              Civic<span className="text-civic-emerald">AI</span>{' '}
              <span className="badge bg-white bg-opacity-10 text-white-50 fw-normal ms-1" style={{ fontSize: '0.7rem' }}>
                Admin Console
              </span>
            </span>
          </Link>

          <Link to="/" className="btn btn-civic-outline-light btn-sm px-3">
            &larr; Home
          </Link>
        </div>
      </header>

      {/* Centered Elevated Admin Card */}
      <main className="container py-5">
        <div className="row justify-content-center">
          <div className="col-sm-10 col-md-7 col-lg-5">
            <div
              className="bg-white rounded-4 p-4 p-sm-5"
              style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)' }}
            >
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="civic-section-tag">Restricted Access</span>
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3"
                  style={{
                    width: 40,
                    height: 40,
                    backgroundColor: '#EFF6FF',
                    color: '#102A43',
                  }}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
              </div>

              <h1 className="h3 fw-bold text-civic-navy mb-1">Administrator Login</h1>
              <p className="text-civic-secondary small mb-4">
                Authorised municipal staff only. Sign in to manage complaints, departments, and analytics.
              </p>

              <ErrorAlert message={error} />

              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Staff Email</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="admin@civicai.local"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label">Password</label>
                  <div className="input-group">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Enter staff password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      style={{ borderColor: '#E2E8F0', color: '#64748B' }}
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-civic-navy w-100 py-2"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Access Admin Console'}
                </button>
              </form>

              <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top small">
                <Link to="/login" className="text-decoration-none fw-semibold text-civic-navy">
                  &larr; Citizen Login
                </Link>
                <Link to="/" className="text-decoration-none text-civic-secondary">
                  Public Homepage
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center py-3 small text-white-50">
        CivicAI Municipal Administration Portal
      </footer>
    </div>
  );
}