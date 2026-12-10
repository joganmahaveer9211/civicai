import { useState } from 'react';
import { ErrorAlert } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { authApi, errorMessage } from '../../services/api';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ full_name: user.full_name, phone: user.phone || '', address: user.address || '' });
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setMsg(''); setError(''); setLoading(true);
    try {
      const { data } = await authApi.updateProfile(form);
      updateUser(data);
      setMsg('Profile updated.');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="card-civic" style={{ maxWidth: 560 }} onSubmit={submit}>
      <h5 className="text-navy mb-3">My profile</h5>
      {msg && <div className="alert alert-success">{msg}</div>}
      <ErrorAlert message={error} />
      <div className="mb-2"><label className="form-label">Email (cannot be changed)</label>
        <input className="form-control" value={user.email} disabled /></div>
      <div className="mb-2"><label className="form-label">Full name</label>
        <input className="form-control" required value={form.full_name} onChange={set('full_name')} /></div>
      <div className="mb-2"><label className="form-label">Phone</label>
        <input className="form-control" value={form.phone} onChange={set('phone')} /></div>
      <div className="mb-3"><label className="form-label">Address</label>
        <input className="form-control" value={form.address} onChange={set('address')} /></div>
      <button className="btn btn-civic" disabled={loading}>{loading ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}
