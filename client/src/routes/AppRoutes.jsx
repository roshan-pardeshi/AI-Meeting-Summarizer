import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

// Pages imports
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import UploadMeeting from '../pages/UploadMeeting';
import MeetingDetails from '../pages/MeetingDetails';
import Profile from '../pages/Profile';
import NotFound from '../pages/NotFound';

// Protected layout wrapper
import Layout from '../components/Layout';

/**
 * Route protector wrapper
 */
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader message="Authenticating session..." fullScreen={true} />;
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

/**
 * Route protector wrapper to prevent logged-in users from seeing Auth forms
 */
const PublicOnlyRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader message="Validating session..." fullScreen={true} />;
  }

  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<Home />} />
      
      {/* Auth Pages - Only accessible when logged out */}
      <Route path="/login" element={
        <PublicOnlyRoute>
          <Login />
        </PublicOnlyRoute>
      } />
      <Route path="/register" element={
        <PublicOnlyRoute>
          <Register />
        </PublicOnlyRoute>
      } />

      {/* Protected SaaS Layout Pages */}
      <Route path="/" element={
        <PrivateRoute>
          <Layout />
        </PrivateRoute>
      }>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="upload" element={<UploadMeeting />} />
        <Route path="meetings/:id" element={<MeetingDetails />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* 404 Pages */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
