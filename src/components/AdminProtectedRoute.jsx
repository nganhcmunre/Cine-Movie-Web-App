import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useClerkAuth } from '../contexts/ClerkAuthContext';
import { Loader2 } from 'lucide-react';

const AdminProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, user } = useClerkAuth();
  const location = useLocation();

  // Check localStorage for admin credentials
  const adminUser = localStorage.getItem('cinema_admin');
  const adminToken = localStorage.getItem('cinema_admin_token');

  console.log('AdminProtectedRoute - user:', user);
  console.log('AdminProtectedRoute - isAuthenticated:', isAuthenticated);
  console.log('AdminProtectedRoute - user role:', user?.role);
  console.log('AdminProtectedRoute - admin localStorage:', { hasUser: !!adminUser, hasToken: !!adminToken });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-red-500 animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Đang kiểm tra đăng nhập admin...</p>
        </div>
      </div>
    );
  }

  // Check if user is admin either via Clerk auth or localStorage
  const isAdmin = (isAuthenticated && user?.role === 'admin') || (adminUser && adminToken);

  if (!isAdmin) {
    // Redirect to admin login page with return url
    console.warn('❌ Admin access denied - redirecting to login');
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  console.log('✅ Admin access granted');
  return children;
};

export default AdminProtectedRoute;