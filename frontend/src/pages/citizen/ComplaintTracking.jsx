import { Link, useParams } from 'react-router-dom';
import Timeline from '../../components/Timeline';
import { ErrorAlert, Loading, StatusBadge } from '../../components/ui';
import { STATUSES } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { complaintApi } from '../../services/api';

// Progress bar across the 5 statuses + full chronological timeline with remarks.
export default function ComplaintTracking() {
  const { id } = useParams();
  const c = useFetch(() => complaintApi.get(id), [id]);
  const h = useFetch(() => complaintApi.history(id), [id]);

  if (c.loading || h.loading) return <Loading />;
  if (c.error || h.error) return <ErrorAlert message={c.error || h.error} onRetry={() => { c.reload(); h.reload(); }} />;

  const current = STATUSES.indexOf(c.data.status);
  return (
    <>
      <Link to={`/citizen/complaints/${id}`} className="small">← Back to details</Link>
      <h4 className="text-navy mt-2">Tracking {c.data.unique_complaint_id}</h4>
      <p className="mb-3">{c.data.title} · <StatusBadge value={c.data.status} /></p>

      <div className="card-civic mb-3">
        <div className="d-flex justify-content-between text-center small">
          {STATUSES.map((s, i) => (
            <div key={s} style={{ flex: 1 }} className={i <= current ? 'fw-bold text-success' : 'text-muted'}>
              <div style={{ fontSize: '1.4rem' }}>{i <= current ? '●' : '○'}</div>{s}
            </div>
          ))}
        </div>
      </div>

      <div className="card-civic">
        <h6 className="text-navy mb-3">History</h6>
        <Timeline items={h.data} />
      </div>
    </>
  );
}
