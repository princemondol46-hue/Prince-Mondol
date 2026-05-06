import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { useAuth } from './lib/AuthContext';
import { useState, useEffect } from 'react';

// User Pages
import Splash from './pages/user/Splash';
import Login from './pages/user/Login';
import Register from './pages/user/Register';
import Dashboard from './pages/user/Dashboard';
import Tasks from './pages/user/Tasks';
import JobDetails from './pages/user/JobDetails';
import SubmitTask from './pages/user/SubmitTask';
import History from './pages/user/History';
import Wallet from './pages/user/Wallet';
import Profile from './pages/user/Profile';
import Referral from './pages/user/Referral';
import Leaderboard from './pages/user/Leaderboard';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminTasks from './pages/admin/AdminTasks';
import AdminSubmissions from './pages/admin/AdminSubmissions';
import AdminUsers from './pages/admin/AdminUsers';
import AdminWithdrawals from './pages/admin/AdminWithdrawals';
import AdminSettings from './pages/admin/AdminSettings';

// Components
import UserLayout from './components/user/UserLayout';
import AdminLayout from './components/admin/AdminLayout';

export default function App() {
  const { user, loading, isAdmin, userData } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2800);
    return () => clearTimeout(timer);
  }, []);

  if (loading || showSplash) {
    return <Splash />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes location={location}>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" />} />
        <Route path="/admin/login" element={!user ? <AdminLogin /> : <Navigate to="/admin" />} />

        {/* User Routes */}
        <Route element={<UserProtectedRoute user={user} isBanned={userData?.isBanned} />}>
          <Route element={<UserLayout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/tasks/:id" element={<JobDetails />} />
            <Route path="/tasks/:id/submit" element={<SubmitTask />} />
            <Route path="/history" element={<History />} />
            <Route path="/wallet" element={<Wallet />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/referral" element={<Referral />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
          </Route>
        </Route>

        {/* Admin Routes */}
        <Route element={<AdminProtectedRoute user={user} isAdmin={isAdmin} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/tasks" element={<AdminTasks />} />
            <Route path="/admin/submissions" element={<AdminSubmissions />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/withdrawals" element={<AdminWithdrawals />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </AnimatePresence>
  );
}

function UserProtectedRoute({ user, isBanned }: { user: any; isBanned?: boolean }) {
  if (!user) return <Navigate to="/login" />;
  if (isBanned) return <div className="flex items-center justify-center h-screen bg-bg-dark text-white p-6 text-center">Your account has been banned.</div>;
  return <Outlet />;
}

function AdminProtectedRoute({ user, isAdmin }: { user: any; isAdmin: boolean }) {
  if (!user) return <Navigate to="/admin/login" />;
  if (!isAdmin) return <Navigate to="/" />;
  return <Outlet />;
}

import { Outlet } from 'react-router-dom';
