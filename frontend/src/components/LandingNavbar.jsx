import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Home', href: '#home', id: 'home' },
  { label: 'How It Works', href: '#how-it-works', id: 'how-it-works' },
  { label: 'Features', href: '#features', id: 'features' },
  { label: 'Categories', href: '#categories', id: 'categories' },
  { label: 'About', href: '#about', id: 'about' },
];

export default function LandingNavbar() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);

      const scrollPos = window.scrollY + 140;
      for (let i = NAV_ITEMS.length - 1; i >= 0; i -= 1) {
        const section = document.getElementById(NAV_ITEMS[i].id);
        if (section && section.offsetTop <= scrollPos) {
          setActiveSection(NAV_ITEMS[i].id);
          break;
        }
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSectionClick = (e, href, id) => {
    e.preventDefault();
    setActiveSection(id);
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const dashboardPath =
    user?.role === 'admin' || user?.is_staff ? '/admin/dashboard' : '/citizen/dashboard';

  return (
    <header className={`sticky-top civic-glass-nav ${scrolled ? 'scrolled' : ''}`}>
      <nav className="container py-2 py-lg-3" aria-label="Primary Navigation">
        <div className="d-flex align-items-center justify-content-between gap-3">
          {/* Brand Logo */}
          <a
            href="#home"
            onClick={(e) => handleSectionClick(e, '#home', 'home')}
            className="d-flex align-items-center gap-2 text-decoration-none flex-shrink-0"
          >
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-3"
              style={{
                width: '38px',
                height: '38px',
                background: 'linear-gradient(135deg, #102A43 0%, #10B981 100%)',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.28)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 21h18" />
                <path d="M5 21V7l8-4v18" />
                <path d="M19 21V11l-6-4" />
                <path d="M9 9v.01" />
                <path d="M9 12v.01" />
                <path d="M9 15v.01" />
                <path d="M9 18v.01" />
              </svg>
            </span>
            <div className="d-flex flex-column lh-1">
              <span className="fw-bold fs-5 text-civic-navy">
                Civic<span className="text-civic-emerald">AI</span>
              </span>
              <small className="text-civic-secondary" style={{ fontSize: '0.68rem', letterSpacing: '0.03em' }}>
                Smart Governance
              </small>
            </div>
          </a>

          {/* Desktop Segmented Pill Navigation */}
          <ul className="d-none d-lg-flex align-items-center gap-1 list-unstyled mb-0 civic-nav-pill-group">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => handleSectionClick(e, item.href, item.id)}
                  className={`civic-nav-link ${activeSection === item.id ? 'active' : ''}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Desktop Auth Actions */}
          <div className="d-none d-lg-flex align-items-center gap-2 flex-shrink-0">
            {user && (
              <Link
                to={dashboardPath}
                className="btn btn-civic-navy btn-sm px-3 py-2 d-inline-flex align-items-center gap-1"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
                Dashboard
              </Link>
            )}
            <Link to="/login" className="btn btn-civic-ghost btn-sm px-3 py-2">
              Citizen Login
            </Link>
            <Link to="/register" className="btn btn-civic-emerald btn-sm px-3 py-2">
              Create Account
            </Link>
            <Link
              to="/admin/login"
              className="text-decoration-none text-civic-secondary fw-semibold ms-1 ps-2 border-start d-inline-flex align-items-center gap-1"
              style={{ fontSize: '0.8rem' }}
              title="Municipal Staff Portal"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Admin
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            className="btn btn-civic-ghost d-lg-none px-2 py-1"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="d-lg-none mt-3 pt-3 border-top">
            <ul className="list-unstyled d-flex flex-column gap-1 mb-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleSectionClick(e, item.href, item.id)}
                    className={`d-flex align-items-center justify-content-between py-2 px-3 rounded-3 text-decoration-none fw-semibold ${
                      activeSection === item.id
                        ? 'bg-light text-civic-navy'
                        : 'text-civic-secondary'
                    }`}
                  >
                    <span>{item.label}</span>
                    {activeSection === item.id && (
                      <span
                        className="rounded-circle"
                        style={{ width: 7, height: 7, backgroundColor: '#10B981' }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <div className="d-grid gap-2 pb-2">
              {user && (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="btn btn-civic-navy"
                >
                  Open My Dashboard
                </Link>
              )}
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn btn-civic-ghost"
              >
                Citizen Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="btn btn-civic-emerald"
              >
                Create Account
              </Link>
              <Link
                to="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="text-center text-decoration-none text-civic-secondary small pt-1"
              >
                Municipal Staff &bull; Admin Login
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}