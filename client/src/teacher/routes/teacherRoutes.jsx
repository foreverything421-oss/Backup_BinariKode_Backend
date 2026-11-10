import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import TeacherDashboardPage from '../features/dashboard/pages/TeacherDashboardPage';
import TeacherQuestionListPage from '../features/question-management/pages/TeacherQuestionListPage';
import QuestionFormPage from '../features/question-management/pages/QuestionFormPage';
import QuestionDashboardPage from '../features/submissions-review/pages/QuestionDashboardPage';
import TeacherStudentsPage from '../features/classroom/pages/TeacherStudentsPage';

export const TeacherRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<TeacherDashboardPage />} />
      <Route path="/questions" element={<TeacherQuestionListPage />} />
      <Route path="/questions/new" element={<QuestionFormPage />} />
      <Route path="/questions/:id/edit" element={<QuestionFormPage />} />
      <Route path="/questions/:id/dashboard" element={<QuestionDashboardPage />} />
      <Route path="/students" element={<TeacherStudentsPage />} />
      <Route path="/*" element={<TeacherDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default TeacherRoutes;
