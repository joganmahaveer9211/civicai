import { Link } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable';
import { ErrorAlert, Loading, StatCard } from '../../components/ui';
import { STATUS_COLORS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import useFetch from '../../hooks/useFetch';
import { complaintApi } from '../../services/api';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch(() => complaintApi.mySummary());

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <h4 className="text-navy mb-0">Welcome, {user.full_name}</h4>
          <span className="text-muted small">Your complaint summary</span>
        </div>
        <Link to="/citizen/submit" className="btn btn-civic">+ Submit complaint</Link>
      </div>
      <ErrorAlert message={error} onRetry={reload} />
      {loading ? <Loading /> : data && (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-md-4 col-xl"><StatCard label="Total" value={data.total} /></div>
            {Object.entries(data.by_status).map(([s, n]) => (
              <div className="col-6 col-md-4 col-xl" key={s}><StatCard label={s} value={n} color={STATUS_COLORS[s]} /></div>
            ))}
          </div>
          <div className="card-civic">
            <div className="d-flex justify-content-between mb-2">
              <h6 className="text-navy mb-0">Recent complaints</h6>
              <Link to="/citizen/complaints" className="small">View all</Link>
            </div>
            <ComplaintTable rows={data.recent} basePath="/citizen/complaints" />
          </div>
        </>
      )}
    </>
  );
}
