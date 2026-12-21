import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, Users, Plus, ChevronRight,
  Terminal, RefreshCw, ClipboardCheck, ArrowUpRight, UserPlus
} from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import { teacherService } from '@/teacher/services/teacherService';
import AdminDashboardPage from '@/admin/features/dashboard/pages/AdminDashboardPage';
import { StatValueSkeleton, TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import toast from 'react-hot-toast';

const TeacherDashboardInner = () => {
  const { user } = useAuth();
  const flatTeam = user?.hubManagement === true;
  const isManager = user?.role === 'hod' || (flatTeam && user?.role === 'college_admin');
  const [questions, setQuestions] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [assessments, setAssessments] = useState([]);
  const [totalAssessments, setTotalAssessments] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qRes, sRes, aRes] = await Promise.all([
        teacherService.getMyQuestions({ limit: 10 }),
        teacherService.getStudents({ limit: 1 }),
        teacherService.getMyAssessments({ limit: 50 }),
      ]);
      const qList = qRes.data?.data?.questions || [];
      setQuestions(qList);
      setTotalQuestions(qRes.data?.data?.pagination?.total ?? qList.length);
      setStudentCount(sRes.data?.data?.pagination?.total || 0);

      const aList = aRes.data?.data?.assessments || [];
      setAssessments(aList);
      setTotalAssessments(aRes.data?.data?.pagination?.total ?? aList.length);
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [qRes, sRes, aRes] = await Promise.all([
          teacherService.getMyQuestions({ limit: 10 }),
          teacherService.getStudents({ limit: 1 }),
          teacherService.getMyAssessments({ limit: 50 }),
        ]);
        if (cancelled) return;
        const qList = qRes.data?.data?.questions || [];
        setQuestions(qList);
        setTotalQuestions(qRes.data?.data?.pagination?.total ?? qList.length);
        setStudentCount(sRes.data?.data?.pagination?.total || 0);

        const aList = aRes.data?.data?.assessments || [];
        setAssessments(aList);
        setTotalAssessments(aRes.data?.data?.pagination?.total ?? aList.length);
      } catch {
        if (!cancelled) toast.error('Failed to load dashboard data.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const publishedCount = questions.filter((q) => q.status === 'published').length;

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const liveAssessments = assessments.filter((a) => {
    const start = new Date(a.startTime).getTime();
    const end = new Date(a.endTime).getTime();
    return a.status !== 'archived' && nowMs >= start && nowMs <= end;
  });
  const upcomingAssessments = assessments.filter((a) => {
    const start = new Date(a.startTime).getTime();
    return a.status !== 'archived' && nowMs < start;
  });

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
              <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
              {flatTeam ? 'Organisation Overview' : isManager ? 'HOD & Faculty Overview' : 'Teacher Overview'}
            </h2>
            {isManager && (
              <span className="badge bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-semibold px-2 py-0.5 rounded font-ibm-mono">
                {flatTeam ? 'TEAM ADMIN' : 'HOD'}
              </span>
            )}
          </div>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">
            {flatTeam ? 'Invite your team and students, schedule assessments, and review their submissions.' : isManager
              ? 'Lead departmental curriculum, invite and oversee faculty, and track student code evaluations.'
              : 'Monitor curriculum challenges, scheduled assessments, and enrolled student cohorts.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {isManager && (
            <Link to="/teacher/faculty" className="btn-primary btn-sm flex items-center gap-1.5">
              <UserPlus size={14} /> Invite Teacher
            </Link>
          )}
          {flatTeam && <Link to="/teacher/students" className="btn-primary btn-sm"><UserPlus size={14} /> Add students</Link>}
          <Link to="/teacher/tests" className="btn-secondary btn-sm">
            <ClipboardCheck size={14} /> Assessments
          </Link>
          <Link to="/teacher/questions/new" className="btn-secondary btn-sm">
            <Plus size={14} /> Create Question
          </Link>
          <Link to="/teacher/questions" className="btn-secondary btn-sm">
            <BookOpen size={14} /> Questions Library
          </Link>
          <button
            onClick={loadData}
            className="btn-secondary btn-sm cursor-pointer"
            title="Refresh"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* HOD Command Center Banner */}
      {isManager && (
        <div className="card p-4.5 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/30">
              <Users size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
                  {flatTeam ? 'Teachers & Co-admins' : 'Department Faculty & Staff Management'}
                </h3>
                <span className="badge bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-semibold px-2 py-0.5 rounded">
                  {flatTeam ? 'Team Management' : 'HOD Command Center'}
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Invite teachers by email only, manage active faculty roster, and monitor pending registration invitations.
              </p>
            </div>
          </div>
          <Link
            to="/teacher/faculty"
            className="btn-primary text-xs shrink-0 flex items-center gap-2"
          >
            <span>Faculty Roster</span>
            <ChevronRight size={14} />
          </Link>
        </div>
      )}

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/teacher/questions" className="stat-card hover:border-amber-500/40 transition-colors group">
          <div className="flex items-center justify-between">
            <span className="stat-label group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Authored Questions
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <BookOpen size={16} />
            </div>
          </div>
          <div className="stat-value text-stone-900 dark:text-stone-100">
            {loading ? <StatValueSkeleton /> : totalQuestions}
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{publishedCount} published live</p>
        </Link>

        <Link to="/teacher/students" className="stat-card hover:border-amber-500/40 transition-colors group">
          <div className="flex items-center justify-between">
            <span className="stat-label group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              Active Students
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <Users size={16} />
            </div>
          </div>
          <div className="stat-value text-emerald-800 dark:text-emerald-400">
            {loading ? <StatValueSkeleton /> : studentCount}
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">Enrolled student cohort</p>
        </Link>

        <Link to="/teacher/tests" className="stat-card hover:border-sky-500/40 transition-colors group">
          <div className="flex items-center justify-between">
            <span className="stat-label group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
              Scheduled Assessments
            </span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-800/50 flex items-center justify-center text-sky-700 dark:text-sky-400">
              <ClipboardCheck size={16} />
            </div>
          </div>
          <div className="stat-value text-sky-700 dark:text-sky-400">
            {loading ? <StatValueSkeleton /> : totalAssessments}
          </div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">
            {liveAssessments.length > 0
              ? `${liveAssessments.length} currently live`
              : `${upcomingAssessments.length} upcoming scheduled`}
          </p>
        </Link>
      </div>

      {/* Quick shortcuts & Recent Questions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Course Actions</h3>

          {isManager && (
            <Link to="/teacher/faculty" className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group border-amber-500/30">
              <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <UserPlus size={18} />
                </div>
                <div>
                  <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    Faculty Roster &amp; Invites
                  </p>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{flatTeam ? 'Invite & manage your teaching team' : 'Invite & manage department teachers'}</p>
                </div>
              </div>
              <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}

          <Link to="/teacher/tests" className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/50 text-sky-700 dark:text-sky-400 flex items-center justify-center flex-shrink-0">
                <ClipboardCheck size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  Assessments &amp; Scheduled Exams
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">Schedule &amp; monitor proctored tests</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link to="/teacher/questions/new" className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                <Plus size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  New Challenge
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">Add question and test cases</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <Link to="/teacher/students" className="card p-4 hover:border-amber-600/50 hover:shadow-sm transition-all flex items-center justify-between group">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 flex items-center justify-center flex-shrink-0">
                <Users size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-800 dark:group-hover:text-amber-400 transition-colors">
                  Class Roster
                </p>
                <p className="text-xs text-stone-500 dark:text-stone-400">View enrolled students</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-stone-400 group-hover:text-stone-700 dark:group-hover:text-stone-200 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="lg:col-span-2 card p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-3">
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Recent Questions</h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Your recently created challenges</p>
            </div>
            <Link
              to="/teacher/questions"
              className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold font-ibm-mono inline-flex items-center gap-1 group"
            >
              View all <ArrowUpRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-stone-600 dark:text-stone-400 uppercase border-b border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 font-ibm-sans">
                <tr>
                  <th className="py-2.5 px-3">Question</th>
                  <th className="py-2.5 px-3">Difficulty</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-0">
                      <TableRowsSkeleton rows={4} cols={4} />
                    </td>
                  </tr>
                ) : questions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                      No questions created yet. Click &quot;Create New Question&quot; to begin.
                    </td>
                  </tr>
                ) : (
                  questions.map((q) => (
                    <tr key={q._id} className="text-xs hover:bg-stone-50/70 dark:hover:bg-stone-800/40 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-stone-900 dark:text-stone-100">{q.title}</td>
                      <td className="py-2.5 px-3">
                        <span className={`capitalize font-ibm-mono text-[11px] font-semibold ${
                          q.difficulty === 'Easy' ? 'text-emerald-700 dark:text-emerald-400' : q.difficulty === 'Medium' ? 'text-amber-800 dark:text-amber-400' : 'text-rose-700 dark:text-rose-400'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-ibm-mono font-medium ${
                          q.status === 'published' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-800 dark:text-amber-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${q.status === 'published' ? 'bg-emerald-600' : 'bg-amber-600'}`} />
                          {q.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <Link
                          to={`/teacher/questions/${q._id}/edit`}
                          className="text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 font-semibold font-ibm-mono"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  if (user?.hubManagement && ['college_admin', 'admin'].includes(user?.role)) {
    return <AdminDashboardPage />;
  }
  return <TeacherDashboardInner />;
}
