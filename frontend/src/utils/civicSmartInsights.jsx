import React from 'react';

/**
 * 1. Haversine Formula: Do GPS coordinates ke beech distance (meters mein) nikalta hai
 */
export function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const nLat1 = parseFloat(lat1);
  const nLon1 = parseFloat(lon1);
  const nLat2 = parseFloat(lat2);
  const nLon2 = parseFloat(lon2);

  if ([nLat1, nLon1, nLat2, nLon2].some((v) => Number.isNaN(v))) return null;

  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(nLat2 - nLat1);
  const dLon = toRad(nLon2 - nLon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(nLat1)) *
      Math.cos(toRad(nLat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * 2. Existing open complaints mein se nearby duplicates dhoondhta hai (default 250m radius)
 */
export function findNearbyDuplicates(complaints = [], lat, lng, radiusMeters = 250) {
  if (!Array.isArray(complaints) || !lat || !lng) return [];

  return complaints
    .filter((item) => {
      const status = (item.status || '').toLowerCase();
      return status !== 'resolved' && status !== 'closed';
    })
    .map((item) => {
      const dist = calculateDistanceMeters(lat, lng, item.latitude, item.longitude);
      return { ...item, distanceMeters: dist };
    })
    .filter((item) => item.distanceMeters !== null && item.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}

/**
 * 3. Reusable UI Card: Citizen ko pin kiye gaye location ke paas existing complaints dikhata hai
 */
export function NearbyDuplicateAlert({ complaints = [], latitude, longitude, radiusMeters = 250 }) {
  const matches = findNearbyDuplicates(complaints, latitude, longitude, radiusMeters);
  if (matches.length === 0) return null;

  return (
    <div
      className="rounded-3 p-3 mb-3"
      style={{
        backgroundColor: '#FFFBEB',
        border: '1px solid #FDE68A',
        color: '#92400E',
      }}
      role="status"
    >
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        <div className="d-flex align-items-center gap-2 fw-bold small">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2.2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <span>
            {matches.length} Active {matches.length === 1 ? 'Complaint' : 'Complaints'} Found Within {radiusMeters}m
          </span>
        </div>
        <span className="badge rounded-pill" style={{ backgroundColor: '#FEF3C7', color: '#92400E', fontSize: '0.7rem' }}>
          Geo-Check
        </span>
      </div>

      <p className="small mb-2" style={{ color: '#78350F' }}>
        A civic issue has already been reported near this pinned location. You can still submit if yours is a separate issue:
      </p>

      <div className="d-flex flex-column gap-2">
        {matches.slice(0, 3).map((item) => (
          <div
            key={item.id || item.unique_complaint_id}
            className="bg-white rounded-3 px-3 py-2 border d-flex flex-wrap align-items-center justify-content-between gap-2 small"
          >
            <div>
              <span className="fw-bold text-civic-navy me-2">
                {item.unique_complaint_id || item.complaint_id || `#${item.id}`}
              </span>
              <span className="text-dark">{item.title}</span>
            </div>
            <div className="d-flex align-items-center gap-2">
              <span className="badge bg-light text-dark border">
                {item.distanceMeters}m away
              </span>
              <span className="badge bg-primary-subtle text-primary-emphasis text-capitalize">
                {(item.status || 'submitted').replace('_', ' ')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 4. SLA Timer Logic: Priority ke hisab se target resolution window check karta hai
 */
const SLA_HOURS_BY_PRIORITY = {
  critical: 12,
  high: 24,
  medium: 72,
  low: 168,
};

export function getSlaInfo(complaint) {
  if (!complaint?.created_at) return null;

  const status = (complaint.status || '').toLowerCase();
  if (status === 'resolved' || status === 'closed') {
    return { state: 'completed', label: 'SLA Met' };
  }

  const createdMs = new Date(complaint.created_at).getTime();
  if (Number.isNaN(createdMs)) return null;

  const priority = (complaint.priority || 'medium').toLowerCase();
  const slaHours = SLA_HOURS_BY_PRIORITY[priority] || 72;
  const deadlineMs = createdMs + slaHours * 60 * 60 * 1000;
  const diffMs = deadlineMs - Date.now();

  if (diffMs < 0) {
    const overdueHours = Math.max(1, Math.floor(Math.abs(diffMs) / (1000 * 60 * 60)));
    const overdueLabel =
      overdueHours >= 24
        ? `SLA Overdue • ${Math.floor(overdueHours / 24)}d ${overdueHours % 24}h`
        : `SLA Overdue • ${overdueHours}h`;
    return { state: 'overdue', label: overdueLabel };
  }

  const remainingHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
  const remainingLabel =
    remainingHours >= 24
      ? `SLA: ${Math.floor(remainingHours / 24)}d left`
      : `SLA: ${remainingHours}h left`;

  return {
    state: remainingHours <= 6 ? 'warning' : 'ontrack',
    label: remainingLabel,
  };
}

/**
 * 5. Reusable UI Pill Badge: Complaints table aur details page ke liye
 */
export function SlaBadge({ complaint }) {
  const info = getSlaInfo(complaint);
  if (!info || info.state === 'completed') return null;

  const styles = {
    overdue: {
      backgroundColor: '#FEE2E2',
      color: '#991B1B',
      border: '1px solid #FECACA',
    },
    warning: {
      backgroundColor: '#FFEDD5',
      color: '#9A3412',
      border: '1px solid #FED7AA',
    },
    ontrack: {
      backgroundColor: '#EFF6FF',
      color: '#1E40AF',
      border: '1px solid #BFDBFE',
    },
  };

  return (
    <span
      className="badge rounded-pill d-inline-flex align-items-center gap-1"
      style={{
        ...styles[info.state],
        fontSize: '0.7rem',
        fontWeight: 700,
      }}
      title="Service Level Agreement Timer based on Priority"
    >
      <span>&#9201;</span>
      <span>{info.label}</span>
    </span>
  );
}