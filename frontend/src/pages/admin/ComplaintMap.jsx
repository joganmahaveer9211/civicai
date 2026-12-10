import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { Empty, ErrorAlert, Loading, PriorityBadge, StatusBadge } from '../../components/ui';
import { CATEGORIES, PRIORITIES, PRIORITY_COLORS } from '../../constants';
import useFetch from '../../hooks/useFetch';
import { analyticsApi } from '../../services/api';

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (points.length) map.fitBounds(points.map((p) => [p.latitude, p.longitude]), { padding: [40, 40], maxZoom: 15 });
  }, [points, map]);
  return null;
}

export default function ComplaintMap() {
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const { data, loading, error, reload } = useFetch(
    () => analyticsApi.map({ category: category || undefined, priority: priority || undefined }), [category, priority]);

  return (
    <>
      <h4 className="text-navy mb-3">Complaint map</h4>
      <div className="card-civic mb-3">
        <div className="row g-2 align-items-center">
          <div className="col-12 col-md-3"><select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="col-12 col-md-3"><select className="form-select" value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All priorities</option>{PRIORITIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="col-12 col-md-6 d-flex gap-3 flex-wrap small">
            {PRIORITIES.map((p) => (
              <span key={p}><span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: '50%', background: PRIORITY_COLORS[p], marginRight: 4 }} />{p}</span>
            ))}
          </div>
        </div>
      </div>
      <ErrorAlert message={error} onRetry={reload} />
      {loading ? <Loading /> : (
        <>
          {data?.length === 0 && <div className="card-civic mb-3"><Empty title="No complaints with a location">Complaints submitted without coordinates are not shown on the map.</Empty></div>}
          <div className="map-box">
            <MapContainer center={[20.5937, 78.9629]} zoom={4} style={{ height: '100%' }}>
              <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              <FitBounds points={data || []} />
              {(data || []).map((c) => (
                <CircleMarker key={c.id} center={[c.latitude, c.longitude]} radius={10}
                  pathOptions={{ color: '#fff', weight: 2, fillColor: PRIORITY_COLORS[c.priority], fillOpacity: 0.9 }}>
                  <Popup>
                    <div style={{ minWidth: 190 }}>
                      <div className="fw-bold">{c.unique_complaint_id}</div>
                      <div>{c.title}</div>
                      <div className="small text-muted mb-1">{c.category}</div>
                      <PriorityBadge value={c.priority} /> <StatusBadge value={c.status} />
                      <div className="mt-2"><Link to={`/admin/complaints/${c.id}`}>Open complaint</Link></div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </>
      )}
    </>
  );
}
