import { Empty, StatusBadge, formatDate } from './ui';

// Chronological status timeline built from /complaints/<id>/history/
export default function Timeline({ items }) {
  if (!items?.length) return <Empty title="No status updates yet" />;
  return (
    <ul className="timeline">
      {items.map((h) => (
        <li key={h.id}>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <StatusBadge value={h.new_status} />
            {h.previous_status && <span className="small text-muted">from {h.previous_status}</span>}
          </div>
          <div className="small text-muted">{formatDate(h.created_at)}{h.updated_by_name ? ` · ${h.updated_by_name}` : ''}</div>
          {h.remarks && <div className="mt-1">{h.remarks}</div>}
        </li>
      ))}
    </ul>
  );
}
