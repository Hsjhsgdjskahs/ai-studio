
import React from 'react';
// FIX: Use named imports for react-router-dom to fix module resolution issues.
import { Navigate, useLocation } from 'react-router-dom';

const AdminProtectedRoute = ({ children }: { children: React.ReactNode }): React.ReactNode => {
  const isAuthenticated = sessionStorage.getItem('isAdminAuthenticated') === 'true';
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default AdminProtectedRoute;
