import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ComplaintInfo from '../../components/ComplaintInfo';
import Timeline from '../../components/Timeline';
import { ErrorAlert, Loading } from '../../components/ui';
import { ALLOWED_TRANSITIONS, CATEGORIES, PRIORITIES } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { complaintApi, departmentApi, errorMessage } from '../../services/api';

export default function ComplaintManagement() {
  const { id } = useParams();
  const c = useFetch(() => complaintApi.get(id), [id]);
  const h = useFetch(() => complaintApi.history(id), [id]);
  const depts = useFetch(() => departmentApi.list());

  const [fields, setFields] = useState({ predicted_category: '', priority: '', department: '' });
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (c.data) {
      setFields({ predicted_category: c.data.predicted_category, priority: c.data.priority, department: c.data.department || '' });
      setNewStatus('');
    }
  }, [c.data]);

  const run = async (fn, okMsg) => {
    setMsg(''); setError(''); setBusy(true);
    try {
      await fn();
      setMsg(okMsg);
      c.reload(); h.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const saveFields = (e) => {
    e.preventDefault();
    const body = {};
    if (fields.predicted_category !== c.data.predicted_category) body.predicted_category = fields.predicted_category;
    if (fields.priority !== c.data.priority) body.priority = fields.priority;
    if (fields.department && Number(fields.department) !== c.data.department) body.department = Number(fields.department);
    if (!Object.keys(body).length) return setMsg('Nothing changed.');
    run(() => complaintApi.adminUpdate(id, body), 'Complaint updated.');
  };

  const saveStatus = (e) => {
    e.preventDefault();
    if (!newStatus) return setError('Choose the new status.');
    run(() => complaintApi.updateStatus(id, { status: newStatus, remarks }), 'Status updated.').then(() => setRemarks(''));
  };

  if (c.loading && !c.data) return <Loading />;
  if (c.error) return <ErrorAlert message={c.error} onRetry={c.reload} />;
  const complaint = c.data;
  const nextStatuses = ALLOWED_TRANSITIONS[complaint.status] || [];

  return (
    <>
      <Link to={`/admin/complaints/${id}`} className="small">← Back to details</Link>
      <h4 className="text-navy mt-2 mb-3">Manage {complaint.unique_complaint_id}</h4>
      {msg && <div className="alert alert-success">{msg}</div>}
      <ErrorAlert message={error} />

      <div className="row g-3">
        <div className="col-12 col-lg-6">
          <ComplaintInfo c={complaint} />
        </div>
        <div className="col-12 col-lg-6">
          <form className="card-civic mb-3" onSubmit={saveStatus}>
            <h6 className="text-navy">Update status</h6>
            {nextStatuses.length === 0 ? <p className="text-muted small mb-0">This complaint is closed and cannot change status.</p> : (
              <>
                <select className="form-select mb-2" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  <option value="">Select new status</option>{nextStatuses.map((s) => <option key={s}>{s}</option>)}
                </select>
                <textarea className="form-control mb-2" rows={3} maxLength={1000} placeholder="Remarks (visible to the citizen)" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                <button className="btn btn-civic btn-sm" disabled={busy}>Update status</button>
              </>
            )}
          </form>

          <form className="card-civic mb-3" onSubmit={saveFields}>
            <h6 className="text-navy">Correct category, priority or department</h6>
            <label className="form-label small mb-0">Category</label>
            <select className="form-select mb-2" value={fields.predicted_category} onChange={(e) => setFields({ ...fields, predicted_category: e.target.value })}>
              {CATEGORIES.map((x) => <option key={x}>{x}</option>)}</select>
            <label className="form-label small mb-0">Priority</label>
            <select className="form-select mb-2" value={fields.priority} onChange={(e) => setFields({ ...fields, priority: e.target.value })}>
              {PRIORITIES.map((x) => <option key={x}>{x}</option>)}</select>
            <label className="form-label small mb-0">Department</label>
            <select className="form-select mb-2" value={fields.department} onChange={(e) => setFields({ ...fields, department: e.target.value })}>
              {(depts.data || []).map((d) => <option key={d.id} value={d.id}>{d.department_name}</option>)}</select>
            <div className="small text-muted mb-2">Changing the category also re-assigns the department automatically unless you pick a different department.</div>
            <button className="btn btn-outline-primary btn-sm" disabled={busy}>Save changes</button>
          </form>

          <div className="card-civic">
            <h6 className="text-navy mb-3">Timeline</h6>
            {h.loading ? <Loading /> : <Timeline items={h.data} />}
          </div>
        </div>
      </div>
    </>
  );
}
