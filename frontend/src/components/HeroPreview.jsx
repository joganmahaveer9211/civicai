import React, { useState } from 'react';

const SAMPLE_CASES = [
  {
    id: 'CIV-DEMO-104',
    title: 'Sparking streetlight pole & exposed wire near intersection',
    category: 'Streetlight',
    confidence: '84%',
    priority: 'High',
    priorityColor: '#DC2626',
    priorityBg: 'rgba(220, 38, 38, 0.14)',
    scoreDetail: 'Score 4 • Severe Safety Keyword (+2)',
    department: 'Electrical Department',
    status: 'In Progress',
    location: 'Station Road Crossing • 25.3463° N, 74.6364° E',
    updated: 'Assigned automatically in < 1 sec',
  },
  {
    id: 'CIV-DEMO-108',
    title: 'Deep pothole causing waterlogging near hospital gate',
    category: 'Road Damage',
    confidence: '91%',
    priority: 'High',
    priorityColor: '#D97706',
    priorityBg: 'rgba(217, 119, 6, 0.15)',
    scoreDetail: 'Score 4 • Public Infrastructure Base (2) + Hazard (+2)',
    department: 'Public Works & Roads',
    status: 'Dispatched',
    location: 'MG Hospital Main Gate • 25.3512° N, 74.6410° E',
    updated: 'Routed to Ward Engineering Team',
  },
  {
    id: 'CIV-DEMO-112',
    title: 'Overflowing sewer drain & blocked storm line',
    category: 'Drainage and Sewerage',
    confidence: '88%',
    priority: 'Medium',
    priorityColor: '#059669',
    priorityBg: 'rgba(16, 185, 129, 0.16)',
    scoreDetail: 'Score 3 • Drainage Base (2) + Locality Impact (+1)',
    department: 'Drainage & Sanitation',
    status: 'Resolved',
    location: 'Shastri Nagar Sector 4 • 25.3591° N, 74.6482° E',
    updated: 'Verified & closed with citizen rating',
  },
];

export default function HeroPreview() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = SAMPLE_CASES[selectedIdx];

  return (
    <div className="position-relative">
      {/* Main Glass Dashboard Card */}
      <div
        className="civic-glass-dark rounded-4 p-3 p-sm-4 text-white position-relative"
        style={{ boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)' }}
      >
        {/* Top Window Chrome & Demo Label */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom border-white border-opacity-10">
          <div className="d-flex align-items-center gap-2">
            <span className="rounded-circle bg-danger d-inline-block" style={{ width: 10, height: 10 }} />
            <span className="rounded-circle bg-warning d-inline-block" style={{ width: 10, height: 10 }} />
            <span className="rounded-circle bg-success d-inline-block" style={{ width: 10, height: 10 }} />
            <span className="ms-2 small fw-semibold text-white-50">CivicAI Triage Engine</span>
          </div>
          <span
            className="badge rounded-pill px-2 py-1"
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.18)',
              color: '#6EE7B7',
              fontSize: '0.7rem',
              border: '1px solid rgba(16, 185, 129, 0.35)',
            }}
          >
            Interactive Illustrative Preview
          </span>
        </div>

        {/* Interactive Sample Selector Pills */}
        <div className="d-flex flex-wrap gap-2 mb-3">
          {SAMPLE_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className="btn btn-sm rounded-pill px-3 py-1"
              style={{
                fontSize: '0.76rem',
                fontWeight: 600,
                backgroundColor: idx === selectedIdx ? '#10B981' : 'rgba(255,255,255,0.08)',
                color: '#FFFFFF',
                border: idx === selectedIdx ? '1px solid #10B981' : '1px solid rgba(255,255,255,0.14)',
                transition: 'all 0.18s ease',
              }}
            >
              {item.category}
            </button>
          ))}
        </div>

        {/* Mini Overview Metrics Row */}
        <div className="row g-2 mb-3">
          <div className="col-4">
            <div className="rounded-3 p-2 p-sm-3" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>AI Pipeline</div>
              <div className="fw-bold fs-6 text-white">TF-IDF + ML</div>
              <div style={{ fontSize: '0.68rem', color: '#6EE7B7' }}>6 Categories</div>
            </div>
          </div>
          <div className="col-4">
            <div className="rounded-3 p-2 p-sm-3" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>Confidence</div>
              <div className="fw-bold fs-6 text-white">{current.confidence}</div>
              <div style={{ fontSize: '0.68rem', color: '#93C5FD' }}>Auto-Verified</div>
            </div>
          </div>
          <div className="col-4">
            <div className="rounded-3 p-2 p-sm-3" style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}>
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>Routing</div>
              <div className="fw-bold fs-6 text-white">Instant</div>
              <div style={{ fontSize: '0.68rem', color: '#FDE68A' }}>Rule-Scored</div>
            </div>
          </div>
        </div>

        {/* Active Complaint Preview Card */}
        <div
          className="rounded-4 p-3 mb-3"
          style={{
            backgroundColor: '#FFFFFF',
            color: '#172B4D',
            boxShadow: '0 12px 24px rgba(0, 0, 0, 0.2)',
          }}
        >
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <span className="fw-semibold text-civic-secondary" style={{ fontSize: '0.75rem' }}>
              {current.id} &bull; Sample Record
            </span>
            <div className="d-flex align-items-center gap-2">
              <span
                className="badge rounded-pill px-2 py-1"
                style={{
                  backgroundColor: current.priorityBg,
                  color: current.priorityColor,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                }}
              >
                {current.priority} Priority
              </span>
              <span
                className="badge rounded-pill px-2 py-1"
                style={{
                  backgroundColor: '#EFF6FF',
                  color: '#1D4ED8',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                }}
              >
                {current.status}
              </span>
            </div>
          </div>

          <p className="fw-bold mb-2 text-civic-navy" style={{ fontSize: '0.96rem' }}>
            &ldquo;{current.title}&rdquo;
          </p>

          <div className="row g-2 pt-2 border-top small">
            <div className="col-sm-6">
              <div className="text-civic-secondary" style={{ fontSize: '0.7rem' }}>
                AI PREDICTED CATEGORY
              </div>
              <div className="fw-semibold text-civic-navy">
                {current.category}{' '}
                <span className="text-civic-emerald fw-bold">({current.confidence})</span>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="text-civic-secondary" style={{ fontSize: '0.7rem' }}>
                ASSIGNED DEPARTMENT
              </div>
              <div className="fw-semibold text-civic-navy">{current.department}</div>
            </div>
          </div>
        </div>

        {/* Mini Map & Priority Rule Panel */}
        <div className="row g-2 align-items-stretch">
          <div className="col-sm-7">
            <div
              className="rounded-3 p-3 h-100 d-flex flex-column justify-content-between position-relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.24), rgba(16, 185, 129, 0.2))',
                border: '1px solid rgba(255, 255, 255, 0.14)',
              }}
            >
              <div className="d-flex align-items-center justify-content-between mb-1">
                <span className="small fw-semibold text-white d-inline-flex align-items-center gap-1">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34D399" strokeWidth="2.2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Geo-Tagged Pin
                </span>
                <span className="badge bg-dark bg-opacity-50 text-white-50" style={{ fontSize: '0.65rem' }}>
                  GIS Ready
                </span>
              </div>
              <div className="text-white-50" style={{ fontSize: '0.76rem' }}>
                {current.location}
              </div>
            </div>
          </div>

          <div className="col-sm-5">
            <div
              className="rounded-3 p-3 h-100 d-flex flex-column justify-content-between"
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.07)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
              }}
            >
              <div className="text-white-50" style={{ fontSize: '0.7rem' }}>
                PRIORITY ENGINE
              </div>
              <div className="fw-semibold text-white" style={{ fontSize: '0.78rem' }}>
                {current.scoreDetail}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Status Pill (Desktop & Tablet) */}
      <div
        className="d-none d-md-flex align-items-center gap-2 rounded-pill px-3 py-2 bg-white text-civic-navy civic-float position-absolute"
        style={{
          bottom: '-16px',
          left: '20px',
          boxShadow: '0 14px 30px rgba(11, 31, 51, 0.25)',
          border: '1px solid #E2E8F0',
          fontSize: '0.78rem',
          fontWeight: 600,
        }}
      >
        <span
          className="rounded-circle d-inline-block"
          style={{ width: 9, height: 9, backgroundColor: '#10B981' }}
        />
        {current.updated}
      </div>
    </div>
  );
}