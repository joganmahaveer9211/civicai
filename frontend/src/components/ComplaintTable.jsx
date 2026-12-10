import { Link } from 'react-router-dom';
import { SlaBadge } from '../utils/civicSmartInsights';
import { Empty, PriorityBadge, StatusBadge, formatDate } from './ui';

// basePath: '/citizen/complaints' or '/admin/complaints'
export default function ComplaintTable({ rows, basePath, showCitizen = false }) {
  if (!rows?.length) return <Empty title="No complaints found" />;
  return (
    <div className="table-responsive">
      <table className="table table-civic table-hover align-middle mb-0">
        <thead>
          <tr>
            <th>ID</th>
            <th>Title</th>
            {showCitizen && <th>Citizen</th>}
            <th>Category</th>
            <th>Priority</th>
            <th>Status &amp; SLA</th>
            <th>Date</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((c) => (
            <tr key={c.id}>
              <td className="small fw-semibold">{c.unique_complaint_id}</td>
              <td>{c.title}</td>
              {showCitizen && <td>{c.citizen_name}</td>}
              <td className="small">{c.predicted_category}</td>
              <td><PriorityBadge value={c.priority} /></td>
              <td>
                <div className="d-flex flex-column align-items-start gap-1">
                  <StatusBadge value={c.status} />
                  <SlaBadge complaint={c} />
                </div>
              </td>
              <td className="small text-muted">{formatDate(c.created_at)}</td>
              <td><Link className="btn btn-sm btn-outline-primary" to={`${basePath}/${c.id}`}>View</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}