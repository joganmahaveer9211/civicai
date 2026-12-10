import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Empty, ErrorAlert, Loading, Pagination, StatCard, formatDate } from '../../components/ui';
import useFetch from '../../hooks/useFetch';
import { analyticsApi, feedbackApi } from '../../services/api';

const Stars = ({ n }) => <span style={{ color: '#f59e0b' }}>{'★'.repeat(n)}<span style={{ color: '#cbd5e1' }}>{'★'.repeat(5 - n)}</span></span>;

export default function FeedbackManagement() {
  const [page, setPage] = useState(1);
  const list = useFetch(() => feedbackApi.list({ page }), [page]);
  const stats = useFetch(() => analyticsApi.dashboard());

  return (
    <>
      <h4 className="text-navy mb-3">Citizen feedback</h4>
      <div className="row g-3 mb-3">
        <div className="col-6 col-md-3"><StatCard label="Feedback received" value={stats.data?.feedback_count} /></div>
        <div className="col-6 col-md-3"><StatCard label="Average rating" value={stats.data?.average_rating != null ? `${stats.data.average_rating} / 5` : 'n/a'} color="#f59e0b" /></div>
      </div>
      <ErrorAlert message={list.error} onRetry={list.reload} />
      <div className="card-civic">
        {list.loading ? <Loading /> : !list.data?.results?.length ? (
          <Empty title="No feedback yet">Feedback appears here after citizens rate resolved complaints.</Empty>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-civic align-middle mb-0">
                <thead><tr><th>Complaint</th><th>Citizen</th><th>Rating</th><th>Comments</th><th>Date</th></tr></thead>
                <tbody>
                  {list.data.results.map((f) => (
                    <tr key={f.id}>
                      <td><Link to={`/admin/complaints/${f.complaint}`}>{f.complaint_code}</Link><div className="small text-muted">{f.complaint_title}</div></td>
                      <td>{f.citizen_name}</td>
                      <td><Stars n={f.rating} /></td>
                      <td>{f.comments || <span className="text-muted">-</span>}</td>
                      <td className="small text-muted">{formatDate(f.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination count={list.data.count} page={page} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
