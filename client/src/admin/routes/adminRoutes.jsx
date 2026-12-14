import MicroHubPage from '../features/micro-hub/MicroHubPage';
import { Routes, Route, Navigate } from 'react-router-dom';
import PlatformQuestionsPage, { PlatformQuestionForm } from '../features/questions/PlatformQuestionsPage';
import GlobalQuestionsPage, { GlobalQuestionEditor } from '../features/questions/GlobalQuestionsPage';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import AdminDashboardPage from '../features/dashboard/pages/AdminDashboardPage';
import ManageDepartmentsPage from '../features/departments/pages/ManageDepartmentsPage';
import ManageEmailsPage from '../features/email-allowlist/pages/ManageEmailsPage';
import ManageUsersPage from '../features/user-management/pages/ManageUsersPage';
import OrganizationDetailPage from '../features/organizations/pages/OrganizationDetailPage';
import AdminAssessmentListPage from '../features/assessments/pages/AdminAssessmentListPage';
import TeacherAssessmentResultsPage from '@/teacher/features/assessments/pages/TeacherAssessmentResultsPage';

export const AdminRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/micro-hub" element={<Navigate to="/admin" replace />} />
      <Route path="/organizations/:id/team" element={<MicroHubPage />} />
      <Route path="/questions" element={<PlatformQuestionsPage />} />
      <Route path="/global-questions" element={<GlobalQuestionsPage />} />
      <Route path="/global-questions/new" element={<GlobalQuestionEditor />} />
      <Route path="/global-questions/:id/edit" element={<GlobalQuestionEditor />} />
      <Route path="/questions/new" element={<PlatformQuestionForm />} />
      <Route path="/questions/:id/edit" element={<PlatformQuestionForm />} />
      <Route path="/" element={<AdminDashboardPage />} />
      <Route path="/assessments" element={<AdminAssessmentListPage />} />
      <Route path="/assessments/:id/results" element={<TeacherAssessmentResultsPage />} />
      <Route path="/organizations/:id" element={<OrganizationDetailPage />} />
      <Route path="/departments" element={<ManageDepartmentsPage />} />
      <Route path="/emails" element={<ManageEmailsPage />} />
      <Route path="/users" element={<ManageUsersPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/*" element={<AdminDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default AdminRoutes;
