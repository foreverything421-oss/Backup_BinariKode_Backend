import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import SolveLaterPage from '../features/solve-later/pages/SolveLaterPage';
import NotificationsPage from '@/shared/pages/NotificationsPage';
import DashboardLayout from '@/shared/layout/DashboardLayout';
import StudentDashboardPage from '../features/dashboard/pages/StudentDashboardPage';
import StudentQuestionListPage from '../features/problem-catalog/pages/StudentQuestionListPage';
import QuestionDetailPage from '../features/problem-catalog/pages/QuestionDetailPage';
import MySubmissionsPage from '../features/my-submissions/pages/MySubmissionsPage';
import StudentAssessmentListPage from '../features/assessments/pages/StudentAssessmentListPage';
import StudentAssessmentLobbyPage from '../features/assessments/pages/StudentAssessmentLobbyPage';
import LearningAssessmentPage from '../features/learning/pages/LearningAssessmentPage';
import { LessonList, LessonReader, PracticeMcqPage } from '../features/learning/pages/LearningLessonsPage';

// Old /student/learning links and bookmarks now open Practice → Learning Path (query string and hash are preserved).
const LegacyLearningRedirect = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', 'learning');
  return <Navigate to={`/student/practice?${params.toString()}`} replace />;
};

export const StudentRoutes = () => (
  <DashboardLayout>
    <Routes>
      <Route path="/" element={<StudentDashboardPage />} />
      <Route path="/learning" element={<LegacyLearningRedirect />} />
      <Route path="/learning/assessment" element={<LearningAssessmentPage />} />
      <Route path="/learning/lessons" element={<LessonList />} />
      <Route path="/learning/lessons/:lessonId" element={<LessonReader />} />
      <Route path="/learning/practice-mcq" element={<PracticeMcqPage />} />
      <Route path="/tests" element={<StudentAssessmentListPage />} />
      <Route path="/assessments" element={<StudentAssessmentListPage />} />
      <Route path="/tests/:id/lobby" element={<StudentAssessmentLobbyPage />} />
      <Route path="/assessments/:id/lobby" element={<StudentAssessmentLobbyPage />} />
      <Route path="/practice" element={<StudentQuestionListPage />} />
      <Route path="/practice/:id" element={<QuestionDetailPage />} />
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
