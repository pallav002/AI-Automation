import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Landing from './pages/Landing';
import Login from './pages/Login';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import EnterpriseAdminDashboard from './pages/EnterpriseAdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/superadmin" element={<ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}><SuperAdminDashboard /></ProtectedRoute>} />
          <Route path="/enterprise" element={<ProtectedRoute allowedRoles={['ROLE_ENTERPRISE_ADMIN']}><EnterpriseAdminDashboard /></ProtectedRoute>} />
          <Route path="/employee" element={<ProtectedRoute allowedRoles={['ROLE_EMPLOYEE']}><EmployeeDashboard /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
