import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import StudentDashboardPage from '../features/dashboard/pages/StudentDashboardPage';
import StudentQuestionListPage from '../features/problem-catalog/pages/StudentQuestionListPage';
import QuestionDetailPage from '../features/problem-catalog/pages/QuestionDetailPage';
import MySubmissionsPage from '../features/my-submissions/pages/MySubmissionsPage';

export const StudentRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<StudentDashboardPage />} />
      <Route path="/questions" element={<StudentQuestionListPage />} />
      <Route path="/questions/:id" element={<QuestionDetailPage />} />
      <Route path="/submissions" element={<MySubmissionsPage />} />
      <Route path="/*" element={<StudentDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default StudentRoutes;
