import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LandingNavbar from '../components/LandingNavbar';
import HeroPreview from '../components/HeroPreview';
import LandingFooter from '../components/LandingFooter';

const HIGHLIGHTS = [
  {
    title: 'AI-Based Classification',
    desc: 'Intelligent text understanding automatically categorizes citizen reports across 6 civic service domains.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z" />
        <path d="M16 14H8a4 4 0 0 0-4 4v2h16v-2a4 4 0 0 0-4-4z" />
        <circle cx="19" cy="5" r="2" />
      </svg>
    ),
  },
  {
    title: 'Smart Priority Prediction',
    desc: 'Automated severity evaluation detects urgent safety hazards so critical issues receive immediate attention.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    ),
  },
  {
    title: 'Automatic Department Assignment',
    desc: 'Eliminates manual routing delays by dispatching every validated complaint directly to the responsible department.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M16 3h5v5" />
        <path d="M8 3H3v5" />
        <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3" />
        <path d="m15 9 6-6" />
      </svg>
    ),
  },
  {
    title: 'Transparent Complaint Tracking',
    desc: 'Real-time status timelines, geo-tagged locations, and resolution feedback keep citizens informed at every step.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit a Complaint',
    desc: 'Citizens describe the civic issue, attach photo evidence, and pin the exact street location on an interactive map.',
  },
  {
    step: '02',
    title: 'AI Classifies the Issue',
    desc: 'CivicAI analyzes the complaint details and automatically identifies the civic category with a confidence score.',
  },
  {
    step: '03',
    title: 'Priority and Department Are Assigned',
    desc: 'The priority engine evaluates urgency and dispatches the ticket straight to the right municipal department.',
  },
  {
    step: '04',
    title: 'Track the Resolution',
    desc: 'Monitor status updates from Submitted to Resolved and share citizen satisfaction feedback after closure.',
  },
];

const BENTO_FEATURES = [
  {
    title: 'Smart Complaint Registration',
    desc: 'Structured submission form supporting descriptions, photo uploads, address details, and precise map coordinates.',
    tag: 'Citizen Portal',
    colClass: 'col-lg-6',
    accent: '#2563EB',
  },
  {
    title: 'AI-Based Complaint Classification',
    desc: 'Automated language analysis predicts issue categories immediately upon submission with clear confidence indicators.',
    tag: 'Smart Triage',
    colClass: 'col-lg-6',
    accent: '#10B981',
  },
  {
    title: 'Complaint Priority Prediction',
    desc: 'Transparent scoring rules combine base category severity with critical safety keywords to highlight urgent hazards.',
    tag: 'Urgency Engine',
    colClass: 'col-md-6 col-lg-4',
    accent: '#D97706',
  },
  {
    title: 'Automatic Department Assignment',
    desc: 'Instant department mapping routes each complaint to Electrical, Roads, Water Supply, Drainage, or Sanitation teams.',
    tag: 'Automation',
    colClass: 'col-md-6 col-lg-4',
    accent: '#102A43',
  },
  {
    title: 'Complaint Status Tracking',
    desc: 'Unique tracking IDs and chronological status timelines give citizens full visibility from submission to resolution.',
    tag: 'Transparency',
    colClass: 'col-md-6 col-lg-4',
    accent: '#059669',
  },
  {
    title: 'Admin Dashboard and Analytics',
    desc: 'Comprehensive municipal control center with department workloads, priority breakdowns, and resolution insights.',
    tag: 'Command Center',
    colClass: 'col-md-6 col-lg-4',
    accent: '#2563EB',
  },
  {
    title: 'Location-Based Complaint Map',
    desc: 'Interactive spatial map displays geo-tagged civic incidents so administrators can identify neighborhood hotspots.',
    tag: 'GIS Mapping',
    colClass: 'col-md-6 col-lg-4',
    accent: '#10B981',
  },
  {
    title: 'Citizen Resolution Feedback',
    desc: 'Post-resolution rating and review workflow closes the accountability loop and informs service quality metrics.',
    tag: 'Accountability',
    colClass: 'col-md-6 col-lg-4',
    accent: '#102A43',
  },
];

const CATEGORIES = [
  {
    name: 'Road Damage',
    desc: 'Potholes, cracked asphalt, broken speed breakers, damaged footpaths, and caved-in road stretches.',
    dept: 'Public Works & Roads',
    color: '#D97706',
    bg: '#FEF3C7',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M4 19L8 5" />
        <path d="M16 5l4 14" />
        <path d="M12 6v2" />
        <path d="M12 11v2" />
        <path d="M12 16v2" />
      </svg>
    ),
  },
  {
    name: 'Garbage and Sanitation',
    desc: 'Overflowing public dustbins, uncollected waste piles, open dumping, and unswept colony streets.',
    dept: 'Sanitation & Waste Mgmt',
    color: '#059669',
    bg: '#D1FAE5',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </svg>
    ),
  },
  {
    name: 'Water Supply',
    desc: 'Burst municipal pipelines, contaminated or muddy tap water, low pressure, and delayed water tankers.',
    dept: 'Water Works Department',
    color: '#2563EB',
    bg: '#DBEAFE',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
  {
    name: 'Drainage and Sewerage',
    desc: 'Blocked storm drains, overflowing manholes, choked sewer lines, and monsoon waterlogging.',
    dept: 'Drainage Department',
    color: '#0F766E',
    bg: '#CCFBF1',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 12h20" />
        <path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
        <path d="M9 12v4" />
        <path d="M15 12v4" />
      </svg>
    ),
  },
  {
    name: 'Streetlight',
    desc: 'Non-functional street lamps, flickering poles, exposed live wires, and dark pedestrian crossings.',
    dept: 'Electrical Department',
    color: '#EA580C',
    bg: '#FFEDD5',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
      </svg>
    ),
  },
  {
    name: 'Other Infrastructure',
    desc: 'Damaged park benches, broken traffic signals, missing road signboards, and public facility repairs.',
    dept: 'Municipal Infrastructure',
    color: '#102A43',
    bg: '#E2E8F0',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
];

const PRODUCT_TABS = [
  {
    key: 'submit',
    label: '1. Citizen Submission',
    badge: 'Illustrative Form Preview',
    title: 'Guided Issue Capture with Geo-Location',
    summary:
      'Citizens enter a clear title, description, optional image evidence, and map pin—no need to guess which municipal department handles the issue.',
    fields: [
      { k: 'Citizen Input', v: '“Streetlight pole sparking and power outage on main road”' },
      { k: 'Attached Evidence', v: 'site_photo_evening.jpg • Geo-pinned (25.3581, 74.6407)' },
      { k: 'Submission Time', v: 'Instant ticket ID generated (e.g., CIV-DEMO-209)' },
    ],
  },
  {
    key: 'ai',
    label: '2. AI Classification',
    badge: 'Illustrative Classification Output',
    title: 'Automated Categorization & Confidence Score',
    summary:
      'CivicAI analyzes the complaint text and predicts the matching civic category along with a confidence indicator for accurate routing.',
    fields: [
      { k: 'Predicted Category', v: 'Streetlight (Confidence: 81%)' },
      { k: 'Routed Department', v: 'Electrical Department (Auto-Mapped)' },
      { k: 'Low-Confidence Guard', v: 'Flags ambiguous reports for Admin verification' },
    ],
  },
  {
    key: 'priority',
    label: '3. Priority Scoring',
    badge: 'Illustrative Priority Engine',
    title: 'Explainable Urgency Calculation',
    summary:
      'Instead of opaque sorting, CivicAI records the exact scoring breakdown so administrators see why a complaint was elevated.',
    fields: [
      { k: 'Computed Priority', v: 'Medium / High (Score 3–4)' },
      { k: 'Rule Breakdown', v: 'Base category score + safety/hazard keyword boost' },
      { k: 'Queue Ordering', v: 'High-severity hazards surface at the top of Admin triage' },
    ],
  },
  {
    key: 'track',
    label: '4. Live Tracking',
    badge: 'Illustrative Timeline',
    title: 'End-to-End Status & Citizen Feedback',
    summary:
      'Every status transition—Submitted, In Progress, Resolved—is logged on a transparent timeline followed by a post-resolution citizen feedback form.',
    fields: [
      { k: 'Current Stage', v: 'Submitted → In Progress → Resolved' },
      { k: 'Audit Trail', v: 'Timestamped updates visible to both Citizen and Admin' },
      { k: 'Closure Loop', v: 'Citizen rating & comment recorded in Feedback Management' },
    ],
  },
];

export default function Landing() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const elements = document.querySelectorAll('.civic-reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          } else {
            entry.target.classList.remove('is-visible');
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -30px 0px',
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const reportHref = user ? '/citizen/submit' : '/login';
  const trackHref = user ? '/citizen/track' : '/login';
  const currentProductTab = PRODUCT_TABS[activeTab];

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* A. Sticky Glass Navbar */}
      <LandingNavbar />

      <main className="flex-grow-1">
        {/* B. Hero Section – Premium Split Layout */}
        <section
          id="home"
          className="civic-hero-section text-white py-5"
          style={{ backgroundColor: '#0B1F33', color: '#FFFFFF' }}
        >
          <div className="container py-lg-5">
            <div className="row align-items-center g-5">
              {/* Left Column */}
              <div className="col-lg-6">
                <div className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 mb-4 civic-pill-emerald">
                  <span
                    className="rounded-circle d-inline-block"
                    style={{ width: 7, height: 7, backgroundColor: '#10B981' }}
                  />
                  SMARTER CIVIC SERVICES
                </div>

                <h1
                  className="display-5 fw-extrabold text-white mb-3"
                  style={{ lineHeight: 1.15, letterSpacing: '-0.03em' }}
                >
                  Building Better Communities Starts With One Report.
                </h1>

                <p className="lead text-white-50 mb-4" style={{ fontSize: '1.1rem', maxWidth: '540px' }}>
                  Report civic issues, track their progress and help create cleaner, safer communities through intelligent complaint management.
                </p>

                <div className="d-flex flex-wrap align-items-center gap-3">
                  <Link to={reportHref} className="btn btn-civic-emerald btn-lg px-4">
                    Report an Issue
                  </Link>
                  <Link to={trackHref} className="btn btn-civic-outline-light btn-lg px-4">
                    Track Your Complaint
                  </Link>
                </div>
              </div>

              {/* Right Column: Interactive CivicAI Product Preview */}
              <div className="col-lg-6">
                <HeroPreview />
              </div>
            </div>
          </div>
        </section>

        {/* C. Platform Highlights */}
        <section className="py-5 bg-white border-bottom">
          <div className="container py-2">
            <div className="row g-4">
              {HIGHLIGHTS.map((item, idx) => (
                <div
                  key={item.title}
                  className={`col-sm-6 col-lg-3 civic-reveal civic-stagger-${idx + 1}`}
                >
                  <div className="civic-card civic-card-hover p-4 h-100">
                    <div
                      className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                      style={{
                        width: 46,
                        height: 46,
                        backgroundColor: '#D1FAE5',
                        color: '#065F46',
                      }}
                    >
                      {item.icon}
                    </div>
                    <h3 className="h6 fw-bold mb-2">{item.title}</h3>
                    <p className="text-civic-secondary small mb-0">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* D. How CivicAI Works (4-Step Workflow) */}
        <section id="how-it-works" className="py-5 bg-civic-light">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-5 civic-reveal" style={{ maxWidth: '660px' }}>
              <span className="civic-section-tag mb-3">Automated Workflow</span>
              <h2 className="h1 fw-bold mb-3">How CivicAI Works</h2>
              <p className="text-civic-secondary mb-0">
                From citizen reporting to municipal resolution, every complaint moves through a transparent four-step pipeline.
              </p>
            </div>

            <div className="row g-4">
              {WORKFLOW_STEPS.map((item, idx) => (
                <div
                  key={item.step}
                  className={`col-md-6 col-lg-3 workflow-step-card ${
                    idx < WORKFLOW_STEPS.length - 1 ? 'workflow-connector' : ''
                  } civic-reveal civic-stagger-${idx + 1}`}
                >
                  <div className="civic-card civic-card-hover p-4 h-100 position-relative" style={{ zIndex: 1 }}>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold"
                        style={{
                          width: 44,
                          height: 44,
                          backgroundColor: '#102A43',
                          color: '#FFFFFF',
                          fontSize: '0.9rem',
                        }}
                      >
                        {item.step}
                      </span>
                      <span
                        className="badge rounded-pill"
                        style={{
                          backgroundColor: '#EFF6FF',
                          color: '#2563EB',
                          fontSize: '0.7rem',
                        }}
                      >
                        Step {idx + 1} of 4
                      </span>
                    </div>
                    <h3 className="h5 fw-bold mb-2">{item.title}</h3>
                    <p className="text-civic-secondary small mb-0">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* E. Features – Premium Bento Grid */}
        <section id="features" className="py-5 bg-white border-top border-bottom">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-5 civic-reveal" style={{ maxWidth: '680px' }}>
              <span className="civic-section-tag mb-3">Platform Capabilities</span>
              <h2 className="h1 fw-bold mb-3">Built for Modern Civic Operations</h2>
              <p className="text-civic-secondary mb-0">
                Eight integrated modules connecting citizens, automated triage, and municipal administrators in one cohesive platform.
              </p>
            </div>

            <div className="row g-4">
              {BENTO_FEATURES.map((feat, idx) => (
                <div
                  key={feat.title}
                  className={`${feat.colClass} civic-reveal civic-stagger-${(idx % 4) + 1}`}
                >
                  <div className="civic-card civic-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <span
                          className="badge rounded-pill px-3 py-1"
                          style={{
                            backgroundColor: '#F1F5F9',
                            color: feat.accent,
                            fontWeight: 700,
                            fontSize: '0.72rem',
                          }}
                        >
                          {feat.tag}
                        </span>
                        <span
                          className="rounded-circle d-inline-block"
                          style={{ width: 9, height: 9, backgroundColor: feat.accent }}
                        />
                      </div>
                      <h3 className="h5 fw-bold mb-2">{feat.title}</h3>
                      <p className="text-civic-secondary small mb-0">{feat.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* F. Complaint Categories */}
        <section id="categories" className="py-5 bg-civic-light">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-5 civic-reveal" style={{ maxWidth: '660px' }}>
              <span className="civic-section-tag mb-3">Supported Domains</span>
              <h2 className="h1 fw-bold mb-3">Six Civic Complaint Categories</h2>
              <p className="text-civic-secondary mb-0">
                Every incoming complaint is automatically classified into one of six municipal service categories and routed to the matching department.
              </p>
            </div>

            <div className="row g-4">
              {CATEGORIES.map((cat, idx) => (
                <div
                  key={cat.name}
                  className={`col-md-6 col-lg-4 civic-reveal civic-stagger-${(idx % 3) + 1}`}
                >
                  <div className="civic-card civic-card-hover p-4 h-100">
                    <div className="d-flex align-items-center gap-3 mb-3">
                      <div
                        className="d-inline-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                        style={{
                          width: 48,
                          height: 48,
                          backgroundColor: cat.bg,
                          color: cat.color,
                        }}
                      >
                        {cat.icon}
                      </div>
                      <div>
                        <h3 className="h5 fw-bold mb-0">{cat.name}</h3>
                        <small className="text-civic-secondary">{cat.dept}</small>
                      </div>
                    </div>
                    <p className="text-civic-secondary small mb-0">{cat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* G. Interactive Product Preview Section */}
        <section className="py-5 bg-white border-top border-bottom">
          <div className="container py-lg-4">
            <div className="text-center mx-auto mb-4 civic-reveal" style={{ maxWidth: '680px' }}>
              <span className="civic-section-tag mb-3">System Walkthrough</span>
              <h2 className="h1 fw-bold mb-3">See How a Complaint Moves Through CivicAI</h2>
              <p className="text-civic-secondary mb-0">
                Explore each stage of the CivicAI workflow using illustrative sample records below.
              </p>
            </div>

            {/* Interactive Stage Tabs */}
            <div className="d-flex flex-wrap justify-content-center gap-2 mb-4 civic-reveal">
              {PRODUCT_TABS.map((tab, idx) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  className={`btn rounded-pill px-4 py-2 ${
                    activeTab === idx ? 'btn-civic-navy' : 'btn-civic-ghost'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="civic-card p-4 p-lg-5 civic-reveal">
              <div className="row align-items-center g-4">
                <div className="col-lg-5">
                  <span
                    className="badge rounded-pill px-3 py-1 mb-3"
                    style={{
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      fontWeight: 700,
                      fontSize: '0.73rem',
                    }}
                  >
                    {currentProductTab.badge}
                  </span>
                  <h3 className="h4 fw-bold mb-3">{currentProductTab.title}</h3>
                  <p className="text-civic-secondary mb-4">{currentProductTab.summary}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to={reportHref} className="btn btn-civic-emerald btn-sm px-3 py-2">
                      Try Submitting an Issue
                    </Link>
                    <Link to="/login" className="btn btn-civic-ghost btn-sm px-3 py-2">
                      Sign In to Portal
                    </Link>
                  </div>
                </div>

                <div className="col-lg-7">
                  <div className="rounded-4 p-4 bg-civic-light border">
                    <div className="d-flex align-items-center justify-content-between pb-3 mb-3 border-bottom">
                      <span className="fw-bold small text-civic-navy">
                        Stage Output &bull; Illustrative Demo Data
                      </span>
                      <span className="badge bg-success-subtle text-success-emphasis rounded-pill">
                        Verified Workflow
                      </span>
                    </div>
                    <div className="d-flex flex-column gap-3">
                      {currentProductTab.fields.map((row) => (
                        <div key={row.k} className="bg-white rounded-3 p-3 border">
                          <div className="text-civic-secondary fw-semibold" style={{ fontSize: '0.72rem', textTransform: 'uppercase' }}>
                            {row.k}
                          </div>
                          <div className="fw-semibold text-civic-navy mt-1" style={{ fontSize: '0.94rem' }}>
                            {row.v}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* H. Verified Civic Platform Capabilities */}
        <section id="about" className="py-5 bg-civic-light">
          <div className="container py-lg-4">
            <div className="row align-items-center g-4 mb-4 civic-reveal">
              <div className="col-lg-7">
                <span className="civic-section-tag mb-3">Why CivicAI</span>
                <h2 className="h2 fw-bold mb-2">Faster Triage, Clear Accountability &amp; Safer Neighborhoods</h2>
                <p className="text-civic-secondary mb-0">
                  Designed to bridge the gap between residents and municipal teams through intelligent categorization, transparent priority scoring, and real-time resolution tracking.
                </p>
              </div>
              <div className="col-lg-5 text-lg-end">
                <Link to="/register" className="btn btn-civic-navy">
                  Create Citizen Account &rarr;
                </Link>
              </div>
            </div>

            <div className="row g-4">
              {[
                {
                  metric: '6 Domains',
                  label: 'Automated Issue Categorization',
                  sub: 'Routes road, water, sanitation, drainage, and electrical complaints accurately',
                },
                {
                  metric: '4 Stages',
                  label: 'End-to-End Lifecycle Tracking',
                  sub: 'Submitted, In Progress, Resolved, and verified Citizen Feedback loop',
                },
                {
                  metric: 'Instant',
                  label: 'Explainable Priority Scoring',
                  sub: 'Highlights urgent public safety hazards for immediate departmental action',
                },
                {
                  metric: '24/7 Access',
                  label: 'Unified Citizen & Admin Portals',
                  sub: 'Report issues anytime with photo evidence and precise map coordinates',
                },
              ].map((stat, idx) => (
                <div
                  key={stat.label}
                  className={`col-sm-6 col-lg-3 civic-reveal civic-stagger-${idx + 1}`}
                >
                  <div className="civic-card p-4 h-100">
                    <div className="fw-extrabold fs-3 text-civic-emerald mb-1">{stat.metric}</div>
                    <div className="fw-bold text-civic-navy mb-1">{stat.label}</div>
                    <p className="text-civic-secondary small mb-0">{stat.sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* I. Final CTA Section */}
        <section
          className="civic-hero-section text-white py-5"
          style={{ backgroundColor: '#0B1F33', color: '#FFFFFF' }}
        >
          <div className="container py-lg-4 text-center civic-reveal">
            <div className="mx-auto" style={{ maxWidth: '680px' }}>
              <span className="badge rounded-pill px-3 py-1 mb-3 civic-pill-emerald">
                Get Started Today
              </span>
              <h2 className="display-6 fw-bold text-white mb-3">
                Your City. Your Voice. Your CivicAI.
              </h2>
              <p className="lead text-white-50 mb-4">
                Be part of a smarter way to report and manage civic issues.
              </p>
              <div className="d-flex flex-wrap justify-content-center gap-3">
                <Link to="/register" className="btn btn-civic-emerald btn-lg px-4">
                  Create Citizen Account
                </Link>
                <Link to="/login" className="btn btn-civic-outline-light btn-lg px-4">
                  Login to CivicAI
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* J. Footer */}
      <LandingFooter />
    </div>
  );
}