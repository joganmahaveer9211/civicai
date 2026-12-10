import { useState } from 'react';
import ComplaintTable from '../../components/ComplaintTable';
import { ErrorAlert, Loading, Pagination } from '../../components/ui';
import { CATEGORIES, PRIORITIES, STATUSES } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { complaintApi, departmentApi } from '../../services/api';
import { getSlaInfo } from '../../utils/civicSmartInsights';

const EMPTY = { search: '', category: '', priority: '', department: '', status: '' };

export default function AllComplaints() {
  const [filters, setFilters] = useState(EMPTY);
  const [applied, setApplied] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const depts = useFetch(() => departmentApi.list());
  const params = Object.fromEntries(Object.entries(applied).filter(([, v]) => v));
  const { data, loading, error, reload } = useFetch(() => complaintApi.list({ ...params, page }), [applied, page]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const apply = (e) => { e.preventDefault(); setApplied(filters); setPage(1); };
  const clear = () => { setFilters(EMPTY); setApplied(EMPTY); setPage(1); };

  const overdueCount = (data?.results || []).filter(
    (item) => getSlaInfo(item)?.state === 'overdue'
  ).length;

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <h4 className="text-navy mb-0">All complaints</h4>
        {!loading && overdueCount > 0 && (
          <span
            className="badge rounded-pill px-3 py-2"
            style={{
              backgroundColor: '#FEE2E2',
              color: '#991B1B',
              border: '1px solid #FECACA',
              fontSize: '0.78rem',
            }}
          >
            &#9201; {overdueCount} SLA Overdue on this page
          </span>
        )}
      </div>

      <form className="card-civic mb-3" onSubmit={apply}>
        <div className="row g-2">
          <div className="col-12 col-md-4"><input className="form-control" placeholder="Search title, description or ID" value={filters.search} onChange={set('search')} /></div>
          <div className="col-6 col-md-2"><select className="form-select" value={filters.category} onChange={set('category')}>
            <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="col-6 col-md-2"><select className="form-select" value={filters.priority} onChange={set('priority')}>
            <option value="">All priorities</option>{PRIORITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="col-6 col-md-2"><select className="form-select" value={filters.department} onChange={set('department')}>
            <option value="">All departments</option>{(depts.data || []).map((d) => <option key={d.id} value={d.id}>{d.department_name}</option>)}</select></div>
          <div className="col-6 col-md-2"><select className="form-select" value={filters.status} onChange={set('status')}>
            <option value="">All statuses</option>{STATUSES.map((c) => <option key={c}>{c}</option>)}</select></div>
        </div>
        <div className="mt-2 d-flex gap-2">
          <button className="btn btn-civic btn-sm">Apply filters</button>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={clear}>Clear</button>
        </div>
      </form>
      <ErrorAlert message={error} onRetry={reload} />
      <div className="card-civic">
        {loading ? <Loading /> : (
          <>
            <ComplaintTable rows={data?.results} basePath="/admin/complaints" showCitizen />
            <Pagination count={data?.count || 0} page={page} onChange={setPage} />
          </>
        )}
      </div>
    </>
  );
}