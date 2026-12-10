import { Link, useParams } from 'react-router-dom';
import ComplaintInfo from '../../components/ComplaintInfo';
import Timeline from '../../components/Timeline';
import { ErrorAlert, Loading } from '../../components/ui';
import useFetch from '../../hooks/useFetch';
import { complaintApi } from '../../services/api';

export default function AdminComplaintDetails() {
  const { id } = useParams();
  const c = useFetch(() => complaintApi.get(id), [id]);
  const h = useFetch(() => complaintApi.history(id), [id]);

  if (c.loading) return <Loading />;
  if (c.error) return <ErrorAlert message={c.error} onRetry={c.reload} />;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-2">
        <Link to="/admin/complaints" className="small">← Back to all complaints</Link>
        <Link to={`/admin/complaints/${id}/manage`} className="btn btn-civic btn-sm">Manage complaint</Link>
      </div>
      <div className="row g-3">
        <div className="col-12 col-lg-7"><ComplaintInfo c={c.data} /></div>
        <div className="col-12 col-lg-5">
          <div className="card-civic">
            <h6 className="text-navy mb-3">Status timeline</h6>
            {h.loading ? <Loading /> : <Timeline items={h.data} />}
          </div>
        </div>
      </div>
    </>
  );
}
