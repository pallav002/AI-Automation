import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090b] flex items-center justify-center text-teal-400 font-bold animate-pulse text-sm">
        Verifying Tenant Context...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // If unauthorized, fallback to standard login
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
