import React, { createContext, useState, useContext, useEffect } from 'react';
import { useUser, useClerk, useSession } from '@clerk/clerk-react';
import toast from 'react-hot-toast';
import { clerkAPI } from '../services/clerkApiServices';

const ClerkAuthContext = createContext();

export const useClerkAuth = () => {
  const context = useContext(ClerkAuthContext);
  if (!context) {
    throw new Error('useClerkAuth must be used within a ClerkAuthProvider');
  }
  return context;
};

export const ClerkAuthProvider = ({ children }) => {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useUser();
  const { session } = useSession();
  const { signOut } = useClerk();
  const [localUser, setLocalUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (clerkLoaded) {
      if (isSignedIn && clerkUser && session) {
        syncClerkUserWithBackend();
      } else {
        setLocalUser(null);
        setLoading(false);
      }
    }
  }, [clerkUser, isSignedIn, clerkLoaded, session]);

  const syncClerkUserWithBackend = async (isAdminLogin = false) => {
    try {
      // Get JWT token from Clerk session
      const token = await session.getToken();
      
      if (!token) {
        setLoading(false);
        return;
      }
      
      // Store token in localStorage for API client
      localStorage.setItem('clerk_token', token);
      
      const response = await clerkAPI.syncUser(token);
      
      if (response.data?.success && response.data?.data?.user) {
        const user = response.data.data.user;
        
        if (!user.isActive) {
          toast.error('Tài khoản của bạn đã bị tạm khóa!');
          await signOut();
          setLocalUser(null);
          localStorage.removeItem('clerk_token');
        } else {
          setLocalUser(user);
          
          // If this is admin login, check role and store in admin storage
          if (isAdminLogin) {
            if (user.role === 'admin') {
              localStorage.setItem('cinema_admin', JSON.stringify(user));
              localStorage.setItem('cinema_admin_token', token);
            } else {
              toast.error('Bạn không có quyền truy cập trang quản trị! Chỉ Admin mới có thể đăng nhập.', {
                duration: 5000
              });
              await signOut();
              setLocalUser(null);
              localStorage.removeItem('clerk_token');
              return;
            }
          }
          
          // Only show success toast if not admin login (AdminLogin will show its own toast)
          if (!isAdminLogin) {
            toast.success(`Chào mừng ${user.fullName || user.email}!`);
          }
        }
      } else {
        toast.error('Lỗi: Phản hồi từ server không hợp lệ');
      }
    } catch (error) {
      console.error('Error syncing user with backend:', error);
      
      // Check if error is due to Clerk not being configured
      const errorMessage = error.message || '';
      const errorResponse = error.response?.data?.message || '';
      
      if (errorMessage.includes('not configured') || errorResponse.includes('not configured')) {
        toast.error('Clerk chưa được cấu hình! Vui lòng dùng Traditional Login (Email/Password)', {
          duration: 5000
        });
        await signOut();
        setLocalUser(null);
      } else if (errorMessage.includes('Access denied') || errorResponse.includes('Access denied')) {
        toast.error('Phiên đăng nhập hết hạn! Vui lòng đăng nhập lại', {
          duration: 4000
        });
        await signOut();
        setLocalUser(null);
      } else {
        toast.error('Không thể đồng bộ tài khoản! Vui lòng thử lại sau.');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await signOut();
      setLocalUser(null);
      localStorage.removeItem('clerk_token');
      localStorage.removeItem('cinema_admin');
      localStorage.removeItem('cinema_admin_token');
      toast.success('Đăng xuất thành công!');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Có lỗi xảy ra khi đăng xuất!');
    }
  };

  const syncAsAdmin = async () => {
    if (session) {
      await syncClerkUserWithBackend(true);
    }
  };

  const value = {
    user: localUser,
    clerkUser,
    logout,
    loading,
    isAuthenticated: !!localUser && isSignedIn,
    syncAsAdmin
  };

  return (
    <ClerkAuthContext.Provider value={value}>
      {children}
    </ClerkAuthContext.Provider>
  );
};

