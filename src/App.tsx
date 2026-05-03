import React from 'react';
import { useAuth } from './lib/AuthContext';
import { AuthPage } from './pages/AuthPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { Dashboard } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AlertCircle } from 'lucide-react';

export default function App() {
  const { user, studentData, role, isLoading } = useAuth();
  const path = window.location.pathname;

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50 text-blue-600 font-bold text-xl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          MEMUAT APLIKASI...
        </div>
      </div>
    );
  }

  // Handle Admin path
  if (path === '/admin') {
    if (role === 'admin') return <AdminDashboard />;
    return <AdminLoginPage />;
  }

  if (!user && !studentData) {
    return <AuthPage />;
  }

  return (
    <>
      {role === 'admin' ? <AdminDashboard /> : <Dashboard />}
    </>
  );
}
