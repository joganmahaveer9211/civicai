import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorAlert, Loading } from '../../components/ui';
import useFetch from '../../hooks/useFetch';
import { complaintApi, errorMessage, feedbackApi } from '../../services/api';

export default function FeedbackForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const c = useFetch(() => complaintApi.get(id), [id]);
  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (rating < 1) return setError('Please choose a star rating from 1 to 5.');
    setError('');
    setLoading(true);
    try {
      await feedbackApi.create({ complaint: Number(id), rating, comments });
      navigate(`/citizen/complaints/${id}`);
    } catch (err) {
      setError(errorMessage(err)); // e.g. duplicate feedback or complaint not resolved yet
    } finally {
      setLoading(false);
    }
  };

  if (c.loading) return <Loading />;
  if (c.error) return <ErrorAlert message={c.error} />;
  if (!c.data.can_give_feedback) {
    return (
      <div className="card-civic" style={{ maxWidth: 560 }}>
        <p className="mb-2">{c.data.feedback_submitted ? 'Feedback was already submitted for this complaint.' : 'Feedback is available once the complaint is Resolved or Closed.'}</p>
        <Link to={`/citizen/complaints/${id}`}>Back to complaint</Link>
      </div>
    );
  }

  return (
    <form className="card-civic" style={{ maxWidth: 560 }} onSubmit={submit}>
      <h5 className="text-navy">Feedback for {c.data.unique_complaint_id}</h5>
      <p className="text-muted small">{c.data.title}</p>
      <ErrorAlert message={error} />
      <div className="mb-3">
        <label className="form-label d-block">Rating</label>
        {[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} className={`star-btn ${n <= rating ? 'on' : ''}`} onClick={() => setRating(n)} aria-label={`${n} star`}>★</button>
        ))}
      </div>
      <div className="mb-3"><label className="form-label">Comments (optional)</label>
        <textarea className="form-control" rows={4} maxLength={1000} value={comments} onChange={(e) => setComments(e.target.value)} /></div>
      <button className="btn btn-civic" disabled={loading}>{loading ? 'Submitting...' : 'Submit feedback'}</button>
    </form>
  );
}
