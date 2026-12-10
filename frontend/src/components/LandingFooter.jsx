import React from 'react';
import { Link } from 'react-router-dom';

export default function LandingFooter() {
  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="bg-civic-deep-navy text-white pt-5 pb-4 border-top border-white border-opacity-10">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-white border-opacity-10">
          {/* Brand Column */}
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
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
                  <path d="M3 21h18" />
                  <path d="M5 21V7l8-4v18" />
                  <path d="M19 21V11l-6-4" />
                </svg>
              </span>
              <span className="fw-bold fs-5 text-white">
                Civic<span className="text-civic-emerald">AI</span>
              </span>
            </div>
            <p className="text-white-50 small mb-3" style={{ maxWidth: '340px' }}>
              A unified digital platform empowering citizens to report local infrastructure issues, connect directly with municipal departments, and track resolutions transparently.
            </p>
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill civic-glass-dark small text-white-50">
              <span className="rounded-circle bg-success d-inline-block" style={{ width: 8, height: 8 }} />
              24&times;7 Citizen Grievance &amp; Response Portal
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="col-6 col-md-4 col-lg-2">
            <h6 className="text-white fw-bold mb-3 small text-uppercase" style={{ letterSpacing: '0.06em' }}>
              Platform
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <a href="#home" onClick={(e) => scrollToSection(e, '#home')} className="text-white-50 text-decoration-none">
                  Home
                </a>
              </li>
              <li>
                <a href="#how-it-works" onClick={(e) => scrollToSection(e, '#how-it-works')} className="text-white-50 text-decoration-none">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#features" onClick={(e) => scrollToSection(e, '#features')} className="text-white-50 text-decoration-none">
                  Features
                </a>
              </li>
              <li>
                <a href="#categories" onClick={(e) => scrollToSection(e, '#categories')} className="text-white-50 text-decoration-none">
                  Categories
                </a>
              </li>
              <li>
                <a href="#about" onClick={(e) => scrollToSection(e, '#about')} className="text-white-50 text-decoration-none">
                  Why CivicAI
                </a>
              </li>
            </ul>
          </div>

          {/* Portals & Access */}
          <div className="col-6 col-md-4 col-lg-3">
            <h6 className="text-white fw-bold mb-3 small text-uppercase" style={{ letterSpacing: '0.06em' }}>
              Portals &amp; Access
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
              <li>
                <Link to="/login" className="text-white-50 text-decoration-none">
                  Citizen Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-white-50 text-decoration-none">
                  Create Citizen Account
                </Link>
              </li>
              <li>
                <Link to="/citizen/submit" className="text-white-50 text-decoration-none">
                  Report an Issue
                </Link>
              </li>
              <li>
                <Link to="/citizen/track" className="text-white-50 text-decoration-none">
                  Track Your Complaint
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="text-civic-emerald text-decoration-none fw-medium">
                  Administrator Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Supported Categories */}
          <div className="col-md-4 col-lg-3">
            <h6 className="text-white fw-bold mb-3 small text-uppercase" style={{ letterSpacing: '0.06em' }}>
              Complaint Categories
            </h6>
            <ul className="list-unstyled d-flex flex-column gap-2 small text-white-50 mb-0">
              <li>Road Damage</li>
              <li>Garbage and Sanitation</li>
              <li>Water Supply</li>
              <li>Drainage and Sewerage</li>
              <li>Streetlight</li>
              <li>Other Infrastructure</li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 pt-4 small text-white-50">
          <div>&copy; {new Date().getFullYear()} CivicAI &mdash; Intelligent Civic Complaint Management System.</div>
          <div>Built for Transparent &amp; Responsive Smart Cities.</div>
        </div>
      </div>
    </footer>
  );
}