// Small reusable UI pieces: badges, loading/error/empty states, stat card, pagination.
import { PRIORITY_COLORS, STATUS_COLORS } from '../constants';

export const PriorityBadge = ({ value }) => (
  <span className="badge-pill" style={{ background: PRIORITY_COLORS[value] || '#64748b' }}>{value}</span>
);

export const StatusBadge = ({ value }) => (
  <span className="badge-pill" style={{ background: STATUS_COLORS[value] || '#64748b' }}>{value}</span>
);

export const Loading = ({ text = 'Loading...' }) => (
  <div className="text-center text-muted py-5">
    <div className="spinner-border spinner-border-sm me-2" role="status" />{text}
  </div>
);

export const ErrorAlert = ({ message, onRetry }) =>
  message ? (
    <div className="alert alert-danger d-flex justify-content-between align-items-center">
      <span>{message}</span>
      {onRetry && <button className="btn btn-sm btn-outline-danger" onClick={onRetry}>Retry</button>}
    </div>
  ) : null;

export const Empty = ({ title = 'Nothing here yet', children }) => (
  <div className="text-center text-muted py-5">
    <div className="fw-semibold">{title}</div>
    {children && <div className="small mt-1">{children}</div>}
  </div>
);

export const StatCard = ({ label, value, color }) => (
  <div className="stat-card" style={color ? { borderLeftColor: color } : undefined}>
    <div className="value">{value ?? '-'}</div>
    <div className="label">{label}</div>
  </div>
);

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '-';

// DRF page-number pagination
export function Pagination({ count, page, pageSize = 10, onChange }) {
  const pages = Math.max(1, Math.ceil(count / pageSize));
  if (pages <= 1) return null;
  return (
    <div className="d-flex justify-content-between align-items-center mt-3">
      <span className="small text-muted">{count} complaints</span>
      <div className="btn-group">
        <button className="btn btn-sm btn-outline-secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
        <span className="btn btn-sm btn-light disabled">Page {page} of {pages}</span>
        <button className="btn btn-sm btn-outline-secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
      </div>
    </div>
  );
}
