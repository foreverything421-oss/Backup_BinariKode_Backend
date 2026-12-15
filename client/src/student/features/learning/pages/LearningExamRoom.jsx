import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentExamWorkspacePage from '@/student/features/assessments/pages/StudentExamWorkspacePage';
import { learningService } from '@/student/services/learningService';
import { createLearningExamAdapter } from '../learningExamAdapter';

// Full-screen proctored room (the same screen as college assessments) for a learning-assessment attempt.
export default function LearningExamRoom() {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(undefined);
  useEffect(() => {
    let live = true;
    learningService.getActiveAssessment()
      .then(res => { if (live) setAttempt(res.data?.data?.activeAttempt || null); })
      .catch(() => { if (live) setAttempt(null); });
    return () => { live = false; };
  }, []);
  useEffect(() => { if (attempt === null) navigate('/student/learning/assessment', { replace: true }); }, [attempt, navigate]);
  const adapter = useMemo(() => attempt ? createLearningExamAdapter({
    initial: attempt,
    onSubmitted: (overview) => navigate('/student/learning/assessment', { replace: true, state: { result: overview.learningResult } }),
  }) : null, [attempt, navigate]);
  if (!adapter) return <div className="min-h-screen grid place-items-center text-sm text-stone-500">Loading assessment…</div>;
  return <StudentExamWorkspacePage adapter={adapter} />;
}
