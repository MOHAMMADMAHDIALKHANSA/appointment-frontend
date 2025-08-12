import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '../components/auth/LoginPage';
import RegisterPage from '../components/auth/LoginPage'; // optional: replace with RegisterPage
import NotFoundPage from '../components/NotFoundPage';
import AdminPanel from '../features/admin/AdminPanel';
import SecretaryDashboard from '../features/secretary/SecretaryDashboard';
import ExportAppointmentsPage from '../features/secretary/ExportAppointmentsPage';
import AppointmentPage from '../features/appointments/AppointmentPage';
import AppointmentForm from '../features/appointments/AppointmentForm';
import DoctorProfile from '../features/doctor/DoctorProfile';
import DoctorAppointments from '../features/doctor/DoctorAppointments';
import ProtectedRoute from '../auth/ProtectedRoute';
import MainLayout from '../layouts/MainLayout';

const AppRouter = () => (
  <Router>
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route path="/admin/dashboard" element={<Navigate to="/admin/users" />} />

      {/* Admin */}
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['Admin']}>
          <MainLayout><AdminPanel /></MainLayout>
        </ProtectedRoute>
      } />

      {/* Secretary */}
      <Route path="/secretary/dashboard" element={
        <ProtectedRoute allowedRoles={['Secretary']}>
          <MainLayout><SecretaryDashboard /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/secretary/export" element={
        <ProtectedRoute allowedRoles={['Secretary']}>
          <MainLayout><ExportAppointmentsPage /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/appointments/new" element={
        <ProtectedRoute allowedRoles={['Secretary']}>
          <MainLayout><AppointmentForm /></MainLayout>
        </ProtectedRoute>
      } />

      {/* Doctor */}
      <Route path="/appointments" element={
        <ProtectedRoute allowedRoles={['Doctor']}>
          <MainLayout><DoctorAppointments /></MainLayout>
        </ProtectedRoute>
      } />
      <Route path="/doctor/profile" element={
        <ProtectedRoute allowedRoles={['Doctor']}>
          <MainLayout><DoctorProfile /></MainLayout>
        </ProtectedRoute>
      } />

      {/* Catch-all for unmatched routes */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  </Router>
);

export default AppRouter;
