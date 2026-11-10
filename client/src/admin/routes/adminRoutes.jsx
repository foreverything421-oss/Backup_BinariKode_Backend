import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import AdminDashboardPage from '../features/dashboard/pages/AdminDashboardPage';
import ManageEmailsPage from '../features/email-allowlist/pages/ManageEmailsPage';
import ManageUsersPage from '../features/user-management/pages/ManageUsersPage';

export const AdminRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<AdminDashboardPage />} />
      <Route path="/emails" element={<ManageEmailsPage />} />
      <Route path="/users" element={<ManageUsersPage />} />
      <Route path="/*" element={<AdminDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default AdminRoutes;
