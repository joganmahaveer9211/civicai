import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ErrorAlert } from '../components/ui';
import { authApi, errorMessage } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirm: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (form.password.length < 8) return setError('Password must be at least 8 characters.');
    setLoading(true);
    try {
      const { confirm, ...payload } = form;
      await authApi.register(payload);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setError(errorMessage(err));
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
            <Link to="/login" className="btn btn-civic-ghost btn-sm px-3">
              Citizen Login
            </Link>
          </div>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="flex-grow-1 d-flex align-items-center py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-11 col-xl-10">
              <div className="civic-card overflow-hidden border-0" style={{ boxShadow: '0 20px 45px -12px rgba(16, 42, 67, 0.14)' }}>
                <div className="row g-0">
                  {/* Left Deep Navy Info Panel */}
                  <div
                    className="col-lg-4 p-4 p-lg-5 text-white d-flex flex-column justify-content-between"
                    style={{
                      background: 'linear-gradient(155deg, #0B1F33 0%, #102A43 65%, #133554 100%)',
                    }}
                  >
                    <div>
                      <span className="badge rounded-pill px-3 py-1 mb-3 civic-pill-emerald">
                        Citizen Registration
                      </span>
                      <h2 className="h3 fw-bold text-white mb-3">
                        Make Your Neighborhood Heard
                      </h2>
                      <p className="text-white-50 small mb-4">
                        Create a free citizen account to submit geo-tagged civic issues, monitor resolution timelines, and verify completed repairs.
                      </p>

                      <div className="d-flex flex-column gap-3 small text-white-50">
                        <div className="p-3 rounded-3 civic-glass-dark">
                          <div className="fw-semibold text-white mb-1">Guided Reporting</div>
                          <div>No guesswork—AI routes your issue directly to the right department.</div>
                        </div>
                        <div className="p-3 rounded-3 civic-glass-dark">
                          <div className="fw-semibold text-white mb-1">Transparent Tracking</div>
                          <div>Receive a unique tracking ID for every submitted complaint.</div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-top border-white border-opacity-10 small text-white-50">
                      Already registered?{' '}
                      <Link to="/login" className="text-civic-emerald fw-semibold text-decoration-none">
                        Sign in here &rarr;
                      </Link>
                    </div>
                  </div>

                  {/* Right Registration Form */}
                  <div className="col-lg-8 bg-white p-4 p-sm-5">
                    <div className="mb-4">
                      <h1 className="h3 fw-bold text-civic-navy mb-1">Create Citizen Account</h1>
                      <p className="text-civic-secondary small mb-0">
                        Fill in your details below to register on CivicAI.
                      </p>
                    </div>

                    <ErrorAlert message={error} />

                    <form onSubmit={submit}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label">Full Name *</label>
                          <input
                            className="form-control"
                            placeholder="Enter your full name"
                            required
                            value={form.full_name}
                            onChange={set('full_name')}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Email Address *</label>
                          <input
                            type="email"
                            className="form-control"
                            placeholder="you@example.com"
                            required
                            value={form.email}
                            onChange={set('email')}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Phone (Optional)</label>
                          <input
                            className="form-control"
                            placeholder="e.g. 9876543210"
                            value={form.phone}
                            onChange={set('phone')}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Address / Locality (Optional)</label>
                          <input
                            className="form-control"
                            placeholder="Colony, Ward, or Landmark"
                            value={form.address}
                            onChange={set('address')}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Password *</label>
                          <input
                            type="password"
                            className="form-control"
                            placeholder="Minimum 8 characters"
                            required
                            value={form.password}
                            onChange={set('password')}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label">Confirm Password *</label>
                          <input
                            type="password"
                            className="form-control"
                            placeholder="Re-enter password"
                            required
                            value={form.confirm}
                            onChange={set('confirm')}
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn btn-civic-emerald w-100 py-2 mt-4"
                        disabled={loading}
                      >
                        {loading ? 'Creating account...' : 'Create Citizen Account'}
                      </button>
                    </form>

                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-4 pt-3 border-top small">
                      <span className="text-civic-secondary">
                        Already have an account?{' '}
                        <Link to="/login" className="fw-semibold text-decoration-none">
                          Citizen Login
                        </Link>
                      </span>
                      <Link to="/" className="text-civic-secondary text-decoration-none">
                        &larr; Back to Home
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