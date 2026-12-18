import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, ProtectedRoute } from './components';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import LiveServers from './pages/LiveServers';
import ServerDetails from './pages/ServerDetails';
import LanDevices from './pages/LanDevices';
import AiAnalytics from './pages/AiAnalytics';
import Alerts from './pages/Alerts';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

/**
 * Root router connecting all 9 NEXUS pages.
 */
export default function App() {
  return (
    <Routes>
      {/* Public login page */}
      <Route path="/login" element={<Login />} />

      {/* Protected pages inside Sidebar + Navbar layout */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/servers" element={<LiveServers />} />
        <Route path="/servers/:id" element={<ServerDetails />} />
        <Route path="/lan" element={<LanDevices />} />
        <Route path="/analytics" element={<AiAnalytics />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
