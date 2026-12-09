import { Routes, Route } from 'react-router-dom';
import SolveLaterPage from '../features/solve-later/pages/SolveLaterPage';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import StudentDashboardPage from '../features/dashboard/pages/StudentDashboardPage';
import StudentQuestionListPage from '../features/problem-catalog/pages/StudentQuestionListPage';
import QuestionDetailPage from '../features/problem-catalog/pages/QuestionDetailPage';
import MySubmissionsPage from '../features/my-submissions/pages/MySubmissionsPage';
import StudentAssessmentListPage from '../features/assessments/pages/StudentAssessmentListPage';
import StudentAssessmentLobbyPage from '../features/assessments/pages/StudentAssessmentLobbyPage';

export const StudentRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<StudentDashboardPage />} />
      <Route path="/tests" element={<StudentAssessmentListPage />} />
      <Route path="/assessments" element={<StudentAssessmentListPage />} />
      <Route path="/tests/:id/lobby" element={<StudentAssessmentLobbyPage />} />
      <Route path="/assessments/:id/lobby" element={<StudentAssessmentLobbyPage />} />
      <Route path="/questions" element={<StudentQuestionListPage />} />
      <Route path="/questions/:id" element={<QuestionDetailPage />} />
      <Route path="/solve-later" element={<SolveLaterPage />} />
      <Route path="/submissions" element={<MySubmissionsPage />} />
      <Route path="/my-submissions" element={<MySubmissionsPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/*" element={<StudentDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default StudentRoutes;
