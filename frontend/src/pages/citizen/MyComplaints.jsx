import { useState } from 'react';
import { Link } from 'react-router-dom';
import ComplaintTable from '../../components/ComplaintTable';
import { ErrorAlert, Loading, Pagination } from '../../components/ui';
import { STATUSES } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { complaintApi } from '../../services/api';

export default function MyComplaints() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useFetch(() => complaintApi.mine({ page, status: status || undefined }), [page, status]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <h4 className="text-navy mb-0">My complaints</h4>
        <div className="d-flex gap-2">
          <select className="form-select form-select-sm" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link to="/citizen/submit" className="btn btn-sm btn-civic text-nowrap">+ New</Link>
        </div>
      </div>
      <ErrorAlert message={error} onRetry={reload} />
      <div className="card-civic">
        {loading ? <Loading /> : (
          <>
            <ComplaintTable rows={data?.results} basePath="/citizen/complaints" />
            <Pagination count={data?.count || 0} page={page} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}
