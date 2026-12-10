import { PriorityBadge, StatusBadge, formatDate } from './ui';

const Row = ({ label, children }) => (
  <div className="row py-2 border-bottom">
    <div className="col-12 col-sm-4 text-muted small text-uppercase">{label}</div>
    <div className="col-12 col-sm-8">{children}</div>
  </div>
);

// Read-only details used by both the citizen and the admin detail pages.
export default function ComplaintInfo({ c }) {
  return (
    <div className="card-civic">
      <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
        <div>
          <div className="small text-muted">{c.unique_complaint_id}{c.is_demo && ' · demo record'}</div>
          <h5 className="text-navy mb-0">{c.title}</h5>
        </div>
        <div className="d-flex gap-2"><PriorityBadge value={c.priority} /><StatusBadge value={c.status} /></div>
      </div>
      <Row label="Description">{c.description}</Row>
      <Row label="Category (AI predicted)">
        {c.predicted_category}
        {c.category_confidence != null && <span className="text-muted small"> · model confidence {Math.round(c.category_confidence * 100)}%</span>}
      </Row>
      <Row label="Priority (rule-based)">
        {c.priority}
        {c.priority_reason && <div className="small text-muted">{c.priority_reason}</div>}
      </Row>
      <Row label="Department">{c.department_name || 'Not assigned'}</Row>
      <Row label="Address">{c.address}</Row>
      {c.latitude != null && <Row label="Coordinates">{c.latitude}, {c.longitude}</Row>}
      <Row label="Submitted by">{c.citizen_name}</Row>
      <Row label="Submitted on">{formatDate(c.created_at)}</Row>
      {c.resolved_at && <Row label="Resolved on">{formatDate(c.resolved_at)}</Row>}
      {c.optional_image && (
        <Row label="Photo"><img src={c.optional_image} alt="Complaint" className="img-fluid rounded" style={{ maxHeight: 260 }} /></Row>
      )}
    </div>
  );
}
