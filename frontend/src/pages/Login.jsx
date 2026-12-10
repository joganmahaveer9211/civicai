import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password, 'citizen');
      navigate('/citizen');
    } catch (err) {
      setError(err.response?.status === 401 ? 'Invalid email or password.' : errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column bg-civic-light">
      {/* Top Minimal Header */}
      <header className="bg-white border-bottom py-3">
        <div className="container d-flex align-items-center justify-content-between">
          <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{
                width: '36px',
                height: '36px',
                background: 'linear-gradient(135deg, #102A43 0%, #10B981 100%)',
                color: '#FFFFFF',
              }}
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M3 21h18" />
                <path d="M5 21V7l8-4v18" />
                <path d="M19 21V11l-6-4" />
              </svg>
            </span>
            <span className="fw-bold fs-5 text-civic-navy">
              Civic<span className="text-civic-emerald">AI</span>
            </span>
          </Link>

          <div className="d-flex align-items-center gap-3 small">
            <Link to="/" className="text-decoration-none text-civic-secondary fw-semibold">
              &larr; Back to Home
            </Link>
            <Link to="/admin/login" className="btn btn-civic-ghost btn-sm px-3">
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-10 col-xl-9">
              <div className="civic-card overflow-hidden border-0" style={{ boxShadow: '0 20px 45px -12px rgba(16, 42, 67, 0.14)' }}>
                <div className="row g-0">
                  {/* Left Deep Navy Info Panel */}
                  <div
                    className="col-lg-5 p-4 p-lg-5 text-white d-flex flex-column justify-content-between"
                    style={{
                      background: 'linear-gradient(155deg, #0B1F33 0%, #102A43 65%, #133554 100%)',
                    }}
                  >
                    <div>
                      <span className="badge rounded-pill px-3 py-1 mb-3 civic-pill-emerald">
                        Citizen Portal
                      </span>
                      <h2 className="h3 fw-bold text-white mb-3">
                        Welcome Back to CivicAI
                      </h2>
                      <p className="text-white-50 small mb-4">
                        Sign in to report neighborhood issues, upload photo evidence, and follow real-time municipal resolution updates.
                      </p>

                      <ul className="list-unstyled d-flex flex-column gap-3 small text-white-50 mb-0">
                        <li className="d-flex align-items-start gap-2">
                          <span className="text-civic-emerald fw-bold">&#10003;</span>
                          <span>Instant AI categorization &amp; department routing</span>
                        </li>
                        <li className="d-flex align-items-start gap-2">
                          <span className="text-civic-emerald fw-bold">&#10003;</span>
                          <span>Live status timeline from submission to closure</span>
                        </li>
                        <li className="d-flex align-items-start gap-2">
                          <span className="text-civic-emerald fw-bold">&#10003;</span>
                          <span>Rate &amp; review resolved civic work</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-4 mt-4 border-top border-white border-opacity-10 small text-white-50">
                      New to CivicAI?{' '}
                      <Link to="/register" className="text-civic-emerald fw-semibold text-decoration-none">
                        Create free account &rarr;
                      </Link>
                    </div>
                  </div>

                  {/* Right Login Form */}
                  <div className="col-lg-7 bg-white p-4 p-sm-5">
                    <div className="mb-4">
                      <h1 className="h3 fw-bold text-civic-navy mb-1">Citizen Login</h1>
                      <p className="text-civic-secondary small mb-0">
                        Enter your registered email and password to access your dashboard.
                      </p>
                    </div>

                    {location.state?.registered && (
                      <div className="alert alert-success rounded-3 py-2 small" role="alert">
                        Account created successfully. Please log in below.
                      </div>
                    )}

                    <ErrorAlert message={error} />

                    <form onSubmit={submit}>
                      <div className="mb-3">
                        <label className="form-label">Email Address</label>
                        <input
                          type="email"
                          className="form-control"
                          placeholder="you@example.com"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>

                      <div className="mb-4">
                        <div className="d-flex justify-content-between align-items-center">
                          <label className="form-label mb-1">Password</label>
                        </div>
                        <div className="input-group">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            className="form-control"
                            placeholder="Enter your password"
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
                        className="btn btn-civic-emerald w-100 py-2"
                        disabled={loading}
                      >
                        {loading ? 'Signing in...' : 'Sign In to Citizen Portal'}
                      </button>
                    </form>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3 border-top small">
                      <span className="text-civic-secondary">
                        Don&apos;t have an account?{' '}
                        <Link to="/register" className="fw-semibold text-decoration-none">
                          Create Account
                        </Link>
                      </span>
                      <Link to="/admin/login" className="text-civic-secondary text-decoration-none fw-medium">
                        Administrator Login &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}