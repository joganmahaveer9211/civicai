import { Link, useParams } from 'react-router-dom';
import ComplaintInfo from '../../components/ComplaintInfo';
import Timeline from '../../components/Timeline';
import { ErrorAlert, Loading } from '../../components/ui';
import useFetch from '../../hooks/useFetch';
import { complaintApi } from '../../services/api';

export default function CitizenComplaintDetails() {
  const { id } = useParams();
  const c = useFetch(() => complaintApi.get(id), [id]);
  const h = useFetch(() => complaintApi.history(id), [id]);

  if (c.loading) return <Loading />;
  if (c.error) return <ErrorAlert message={c.error} onRetry={c.reload} />;
  const complaint = c.data;

  return (
    <>
      <Link to="/citizen/complaints" className="small">← Back to my complaints</Link>
      <div className="row g-3 mt-1">
        <div className="col-12 col-lg-7"><ComplaintInfo c={complaint} /></div>
        <div className="col-12 col-lg-5">
          <div className="card-civic mb-3">
            <h6 className="text-navy mb-3">Status timeline</h6>
            {h.loading ? <Loading /> : <Timeline items={h.data} />}
            <Link className="btn btn-sm btn-outline-primary mt-3" to={`/citizen/complaints/${id}/track`}>Open tracking page</Link>
          </div>
          {complaint.can_give_feedback && (
            <div className="card-civic">
              <h6 className="text-navy">Your complaint is {complaint.status.toLowerCase()}</h6>
              <p className="small text-muted">Tell us how it went.</p>
              <Link className="btn btn-success btn-sm" to={`/citizen/complaints/${id}/feedback`}>Give feedback</Link>
            </div>
          )}
          {complaint.feedback_submitted && <div className="alert alert-success">Thank you, your feedback has been submitted.</div>}
        </div>
      </div>
    </>
  );
}
