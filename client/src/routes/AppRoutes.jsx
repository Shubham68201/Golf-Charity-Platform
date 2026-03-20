import { Routes, Route } from 'react-router-dom';
import { ProtectedRoute, AdminRoute } from '../components/ProtectedRoute';

// Public Pages
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Pricing from '../pages/Pricing';
import Charities from '../pages/Charities';
import DrawResults from '../pages/DrawResults';

// Protected Pages
import Dashboard from '../pages/Dashboard';

// Admin Pages
import AdminLayout from '../pages/admin/AdminLayout';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminDraw from '../pages/admin/AdminDraw';
import AdminCharities from '../pages/admin/AdminCharities';
import AdminWinners from '../pages/admin/AdminWinners';
import AdminAnalytics from '../pages/admin/AdminAnalytics';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/charities" element={<Charities />} />
      <Route path="/draws" element={<DrawResults />} />

      {/* Auth required */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* Admin only — AdminRoute guards, then AdminLayout renders the shell */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminAnalytics />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="draws" element={<AdminDraw />} />
          <Route path="charities" element={<AdminCharities />} />
          <Route path="winners" element={<AdminWinners />} />
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;