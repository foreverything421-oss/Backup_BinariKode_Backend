import { Navigate, useLocation } from 'react-router-dom';

// The Learning Path now lives in Practice → Learning Path. This keeps any old import or link working.
const LearningDashboardPage = () => {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  params.set('tab', 'learning');
  return <Navigate to={`/student/practice?${params.toString()}`} replace />;
};

export default LearningDashboardPage;
