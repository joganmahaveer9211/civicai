import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// One shell component, used by two separate layouts (citizen / admin) with different menus and colours.
export default function DashboardLayout({ links, variant, title }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(variant === 'admin' ? '/admin/login' : '/login');
  };

  return (
    <div className="shell">
      {open && <div className="backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${variant} ${open ? 'open' : ''}`}>
        <div className="brand">Civic<span>AI</span> <small className="fs-6 fw-normal text-white-50">{title}</small></div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="user-box">
          <div className="text-white">{user?.full_name}</div>
          <div className="text-white-50 mb-2">{user?.email}</div>
          <button className="btn btn-sm btn-outline-light w-100" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <div className="content">
        <div className="topbar">
          <button className="btn btn-outline-secondary btn-sm menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">☰</button>
          <strong className="text-navy">{title} Panel</strong>
        </div>
        <main className="page"><Outlet /></main>
      </div>
    </div>
  );
}

export const citizenLinks = [
  { to: '/citizen', label: 'Dashboard', end: true },
  { to: '/citizen/submit', label: 'Submit Complaint' },
  { to: '/citizen/complaints', label: 'My Complaints' },
  { to: '/citizen/profile', label: 'Profile' },
];

export const adminLinks = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/complaints', label: 'All Complaints' },
  { to: '/admin/map', label: 'Complaint Map' },
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/feedback', label: 'Feedback' },
];
