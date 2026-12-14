import { Routes, Route } from 'react-router-dom';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import TeacherDashboardPage from '../features/dashboard/pages/TeacherDashboardPage';
import TeacherQuestionListPage from '../features/question-management/pages/TeacherQuestionListPage';
import GlobalQuestionBankPage from '../features/question-management/pages/GlobalQuestionBankPage';
import QuestionFormPage from '../features/question-management/pages/QuestionFormPage';
import QuestionDashboardPage from '../features/submissions-review/pages/QuestionDashboardPage';
import TeacherStudentsPage from '../features/classroom/pages/TeacherStudentsPage';
import TeacherAssessmentListPage from '../features/assessments/pages/TeacherAssessmentListPage';
import TeacherAssessmentFormPage from '../features/assessments/pages/TeacherAssessmentFormPage';
import TeacherAssessmentResultsPage from '../features/assessments/pages/TeacherAssessmentResultsPage';
import DepartmentFacultyPage from '../features/faculty/pages/DepartmentFacultyPage';

export const TeacherRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<TeacherDashboardPage />} />
      <Route path="/faculty" element={<DepartmentFacultyPage />} />
      <Route path="/tests" element={<TeacherAssessmentListPage />} />
      <Route path="/tests/new" element={<TeacherAssessmentFormPage />} />
      <Route path="/tests/:id/edit" element={<TeacherAssessmentFormPage />} />
      <Route path="/tests/:id/results" element={<TeacherAssessmentResultsPage />} />
      <Route path="/questions" element={<TeacherQuestionListPage />} />
      <Route path="/global-questions" element={<GlobalQuestionBankPage />} />
      <Route path="/questions/new" element={<QuestionFormPage />} />
      <Route path="/questions/:id/edit" element={<QuestionFormPage />} />
      <Route path="/questions/:id/dashboard" element={<QuestionDashboardPage />} />
      <Route path="/students" element={<TeacherStudentsPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/*" element={<TeacherDashboardPage />} />
    </Routes>
  </DashboardLayout>
);

export default TeacherRoutes;
