import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MapPicker from '../../components/MapPicker';
import { ErrorAlert, PriorityBadge, StatusBadge, formatDate } from '../../components/ui';
import { complaintApi, errorMessage, mlApi } from '../../services/api';
import { NearbyDuplicateAlert } from '../../utils/civicSmartInsights';

const MAX_IMAGE_MB = 2;

export default function SubmitComplaint() {
  const [form, setForm] = useState({ title: '', description: '', address: '', latitude: '', longitude: '' });
  const [image, setImage] = useState(null);
  const [suggestion, setSuggestion] = useState(null);
  const [existingComplaints, setExistingComplaints] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null);
  const [geoMsg, setGeoMsg] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Load existing complaints silently for geo-proximity duplicate detection
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await complaintApi.list();
        const items = Array.isArray(data) ? data : data?.results || [];
        if (active) setExistingComplaints(items);
      } catch {
        // Silently ignore if unavailable so submission is never impacted
      }
    })();
    return () => { active = false; };
  }, []);

  // Live AI suggestion: after the citizen stops typing, ask the backend to classify the description.
  useEffect(() => {
    if (form.description.trim().length < 15) { setSuggestion(null); return undefined; }
    const timer = setTimeout(async () => {
      try {
        const { data } = await mlApi.predict(form.description);
        setSuggestion(data);
      } catch { setSuggestion(null); }
    }, 800);
    return () => clearTimeout(timer);
  }, [form.description]);

  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoMsg('Geolocation is not supported by this browser.');
    setGeoMsg('Waiting for permission...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) }));
        setGeoMsg('Location captured. You can also click the map to adjust it.');
      },
      () => setGeoMsg('Location permission denied or unavailable. You can click the map instead.')
    );
  };

  const onImage = (e) => {
    const f = e.target.files[0];
    if (!f) return setImage(null);
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { setError('Image must be JPG, PNG or WEBP.'); e.target.value = ''; return; }
    if (f.size > MAX_IMAGE_MB * 1024 * 1024) { setError(`Image must be smaller than ${MAX_IMAGE_MB} MB.`); e.target.value = ''; return; }
    setError('');
    setImage(f);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.title.trim().length < 5) return setError('Title must be at least 5 characters.');
    if (form.description.trim().length < 15) return setError('Please describe the problem in at least 15 characters.');
    if (form.address.trim().length < 5) return setError('Please enter the address or landmark.');
    if ((form.latitude === '') !== (form.longitude === '')) return setError('Provide both latitude and longitude, or leave both empty.');

    const fd = new FormData();
    fd.append('title', form.title.trim());
    fd.append('description', form.description.trim());
    fd.append('address', form.address.trim());
    if (form.latitude !== '') { fd.append('latitude', form.latitude); fd.append('longitude', form.longitude); }
    if (image) fd.append('optional_image', image);

    setLoading(true);
    try {
      const { data } = await complaintApi.create(fd);
      setCreated(data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (created) {
    return (
      <div className="card-civic" style={{ maxWidth: 640 }}>
        <div className="alert alert-success">Your complaint was submitted successfully.</div>
        <dl className="row mb-3">
          <dt className="col-5">Complaint ID</dt><dd className="col-7 fw-bold">{created.unique_complaint_id}</dd>
          <dt className="col-5">Predicted category</dt><dd className="col-7">{created.predicted_category}</dd>
          <dt className="col-5">Priority</dt><dd className="col-7"><PriorityBadge value={created.priority} />
            <div className="small text-muted">{created.priority_reason}</div></dd>
          <dt className="col-5">Assigned department</dt><dd className="col-7">{created.department_name}</dd>
          <dt className="col-5">Submission date</dt><dd className="col-7">{formatDate(created.created_at)}</dd>
          <dt className="col-5">Current status</dt><dd className="col-7"><StatusBadge value={created.status} /></dd>
        </dl>
        <Link className="btn btn-civic me-2" to={`/citizen/complaints/${created.id}`}>View complaint</Link>
        <Link className="btn btn-outline-secondary" to="/citizen/complaints">My complaints</Link>
      </div>
    );
  }

  const lat = form.latitude === '' ? null : Number(form.latitude);
  const lng = form.longitude === '' ? null : Number(form.longitude);

  return (
    <form className="row g-3" onSubmit={submit}>
      <div className="col-12"><h4 className="text-navy mb-0">Submit a complaint</h4></div>
      <div className="col-12"><ErrorAlert message={error} /></div>

      <div className="col-12 col-lg-7">
        <div className="card-civic">
          <div className="mb-3"><label className="form-label">Title</label>
            <input className="form-control" maxLength={150} value={form.title} onChange={set('title')} placeholder="e.g. Pothole near bus stop" /></div>
          <div className="mb-3"><label className="form-label">Description</label>
            <textarea className="form-control" rows={5} maxLength={2000} value={form.description} onChange={set('description')}
              placeholder="Describe the problem in detail. The AI will suggest a category as you type." /></div>
          <div className="mb-3"><label className="form-label">Address / landmark</label>
            <input className="form-control" maxLength={255} value={form.address} onChange={set('address')} /></div>
          <div className="mb-3"><label className="form-label">Photo (optional, JPG/PNG/WEBP, max {MAX_IMAGE_MB} MB)</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="form-control" onChange={onImage} /></div>
        </div>
      </div>

      <div className="col-12 col-lg-5">
        <div className="card-civic mb-3">
          <h6 className="text-navy">AI suggestion (preview)</h6>
          {!suggestion ? <div className="small text-muted">Type at least 15 characters of description to see the suggestion.</div> : (
            <dl className="small mb-0">
              <dt>Category (machine learning)</dt>
              <dd>{suggestion.classification.category} · {Math.round(suggestion.classification.confidence * 100)}% confidence
                {suggestion.classification.low_confidence && <span className="text-warning"> · low confidence, an administrator may review it</span>}</dd>
              <dt>Priority (rule-based)</dt>
              <dd><PriorityBadge value={suggestion.priority.priority} /><div className="text-muted">{suggestion.priority.reason}</div></dd>
              <dt>Department</dt><dd className="mb-0">{suggestion.department}</dd>
            </dl>
          )}
          <div className="small text-muted mt-2">Final values are calculated again on the server when you submit.</div>
        </div>

        <div className="card-civic">
          <h6 className="text-navy">Location (optional)</h6>
          <button type="button" className="btn btn-sm btn-outline-primary mb-2" onClick={useMyLocation}>Use my current location</button>
          {geoMsg && <div className="small text-muted mb-2">{geoMsg}</div>}
          <MapPicker lat={lat} lng={lng} onPick={(a, b) => setForm((f) => ({ ...f, latitude: a.toFixed(6), longitude: b.toFixed(6) }))} />
          <div className="row g-2 mt-1 mb-2">
            <div className="col-6"><input className="form-control form-control-sm" placeholder="Latitude" value={form.latitude} onChange={set('latitude')} /></div>
            <div className="col-6"><input className="form-control form-control-sm" placeholder="Longitude" value={form.longitude} onChange={set('longitude')} /></div>
          </div>

          <NearbyDuplicateAlert
            complaints={existingComplaints}
            latitude={form.latitude}
            longitude={form.longitude}
            radiusMeters={250}
          />

          <div className="small text-muted mt-1">Click the map to place the marker. Complaints without coordinates are not shown on the admin map.</div>
        </div>
      </div>

      <div className="col-12"><button className="btn btn-civic btn-lg" disabled={loading}>{loading ? 'Submitting...' : 'Submit complaint'}</button></div>
    </form>
  );
}