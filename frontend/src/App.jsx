import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import WorkerDashboard from './pages/worker/WorkerDashboard';
import SubmitReport from './pages/worker/SubmitReport';
import MyReports from './pages/worker/MyReports';
import AdminDashboard from './pages/admin/AdminDashboard';
import Analytics from './pages/admin/Analytics';
import AISummary from './pages/admin/AISummary';
import AdminPayments from './pages/admin/AdminPayments';
import PaymentHistory from './pages/admin/PaymentHistory';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="h-screen flex items-center justify-center bg-slate-50"><div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their respective dashboard if not authorized
    return <Navigate to={user.role === 'Admin' ? '/admin/dashboard' : '/worker/dashboard'} replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { user } = useContext(AuthContext);
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Root redirect */}
      <Route path="/" element={<Navigate to={user ? (user.role === 'Admin' ? '/admin/dashboard' : '/worker/dashboard') : '/login'} replace />} />

      {/* Protected Routes */}
      <Route element={<DashboardLayout />}>
        
        {/* Worker Routes */}
        <Route path="/worker/dashboard" element={
          <ProtectedRoute allowedRoles={['Field Worker']}>
            <WorkerDashboard />
          </ProtectedRoute>
        } />
        <Route path="/worker/submit-report" element={
          <ProtectedRoute allowedRoles={['Field Worker']}>
            <SubmitReport />
          </ProtectedRoute>
        } />
        <Route path="/worker/my-reports" element={
          <ProtectedRoute allowedRoles={['Field Worker']}>
            <MyReports />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/analytics" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <Analytics />
          </ProtectedRoute>
        } />
        <Route path="/admin/ai-summary" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AISummary />
          </ProtectedRoute>
        } />
        <Route path="/admin/payments" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <AdminPayments />
          </ProtectedRoute>
        } />
        <Route path="/admin/payment-history" element={
          <ProtectedRoute allowedRoles={['Admin']}>
            <PaymentHistory />
          </ProtectedRoute>
        } />

      </Route>
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
