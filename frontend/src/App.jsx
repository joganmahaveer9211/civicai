import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout, { adminLinks, citizenLinks } from './layouts/DashboardLayout';

import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';

import CitizenDashboard from './pages/citizen/CitizenDashboard';
import SubmitComplaint from './pages/citizen/SubmitComplaint';
import MyComplaints from './pages/citizen/MyComplaints';
import CitizenComplaintDetails from './pages/citizen/ComplaintDetails';
import ComplaintTracking from './pages/citizen/ComplaintTracking';
import FeedbackForm from './pages/citizen/FeedbackForm';
import Profile from './pages/citizen/Profile';

import AdminDashboard from './pages/admin/AdminDashboard';
import AllComplaints from './pages/admin/AllComplaints';
import AdminComplaintDetails from './pages/admin/ComplaintDetails';
import ComplaintManagement from './pages/admin/ComplaintManagement';
import ComplaintMap from './pages/admin/ComplaintMap';
import Analytics from './pages/admin/Analytics';
import FeedbackManagement from './pages/admin/FeedbackManagement';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Citizen panel */}
      <Route element={<ProtectedRoute role="CITIZEN" />}>
        <Route path="/citizen" element={<DashboardLayout links={citizenLinks} variant="citizen" title="Citizen" />}>
          <Route index element={<CitizenDashboard />} />
          <Route path="submit" element={<SubmitComplaint />} />
          <Route path="complaints" element={<MyComplaints />} />
          <Route path="complaints/:id" element={<CitizenComplaintDetails />} />
          <Route path="complaints/:id/track" element={<ComplaintTracking />} />
          <Route path="complaints/:id/feedback" element={<FeedbackForm />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Admin panel (separate layout) */}
      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route path="/admin" element={<DashboardLayout links={adminLinks} variant="admin" title="Admin" />}>
          <Route index element={<AdminDashboard />} />
          <Route path="complaints" element={<AllComplaints />} />
          <Route path="complaints/:id" element={<AdminComplaintDetails />} />
          <Route path="complaints/:id/manage" element={<ComplaintManagement />} />
          <Route path="map" element={<ComplaintMap />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="feedback" element={<FeedbackManagement />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
