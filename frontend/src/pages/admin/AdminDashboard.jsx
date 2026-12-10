import { Link } from 'react-router-dom';
import ChartsPanel from '../../components/ChartsPanel';
import ComplaintTable from '../../components/ComplaintTable';
import { ErrorAlert, Loading, StatCard } from '../../components/ui';
import { PRIORITY_COLORS } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { analyticsApi } from '../../services/api';

export default function AdminDashboard() {
  const stats = useFetch(() => analyticsApi.dashboard());
  const charts = useFetch(() => analyticsApi.charts());

  if (stats.loading) return <Loading />;
  if (stats.error) return <ErrorAlert message={stats.error} onRetry={stats.reload} />;
  const d = stats.data;

  return (
    <>
      <h4 className="text-navy mb-3">Admin dashboard</h4>
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="Total complaints" value={d.total} /></div>
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="Pending" value={d.pending} color="#64748b" /></div>
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="In progress" value={d.in_progress} color="#f59e0b" /></div>
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="Resolved" value={d.resolved} color="#16a34a" /></div>
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="High priority" value={d.high_priority} color={PRIORITY_COLORS.High} /></div>
        <div className="col-6 col-lg-4 col-xl-2"><StatCard label="Critical" value={d.critical_priority} color={PRIORITY_COLORS.Critical} /></div>
      </div>

      {charts.loading ? <Loading /> : charts.error ? <ErrorAlert message={charts.error} onRetry={charts.reload} /> : <ChartsPanel data={charts.data} />}

      <div className="card-civic mt-4">
        <div className="d-flex justify-content-between mb-2">
          <h6 className="text-navy mb-0">Recent complaints</h6>
          <Link to="/admin/complaints" className="small">View all</Link>
        </div>
        <ComplaintTable rows={d.recent_complaints} basePath="/admin/complaints" showCitizen />
      </div>
    </>
  );
}
