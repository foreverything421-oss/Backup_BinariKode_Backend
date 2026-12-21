import StudentAssessmentListPage from '../../assessments/pages/StudentAssessmentListPage';
import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TableRowsSkeleton, CardGridSkeleton } from '@/shared/components/DashboardSkeletons';
import {
  Code2,
  CheckCircle2,
  Terminal,
  BookOpen,
  ArrowRight,
  RefreshCw,
  ArrowUpRight,
  Flame,
  Trophy,
  Award,
  Layers,
  GraduationCap,
  Building2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Zap,
  Edit3,
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import { useAuth } from '@/auth/hooks/useAuth';
import EditProfileModal from '@/student/components/EditProfileModal';
import DashboardInsights, { CodingActivityCard, LearningMiddle } from '../components/DashboardInsights';
import toast from 'react-hot-toast';

const CollegeStudentDashboardPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [metrics, setMetrics] = useState(null);
  const [recommendedQuestions, setRecommendedQuestions] = useState([]);
  const [insights, setInsights] = useState(null);
  const personalized = insights?.learning?.recommendations || [];
  const [loading, setLoading] = useState(true);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // Skill expand states
  const [showAllAdvanced, setShowAllAdvanced] = useState(false);
  const [showAllIntermediate, setShowAllIntermediate] = useState(false);
  const [showAllFundamental, setShowAllFundamental] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [metricsRes, questionsRes] = await Promise.all([
        studentService.getDashboardMetrics(),
        studentService.getQuestions({ limit: 6 }),
      ]);

      setMetrics(metricsRes.data?.data || null);
      setRecommendedQuestions(questionsRes.data?.data?.questions || []);
    } catch {
      toast.error('Failed to load profile & dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [metricsRes, questionsRes] = await Promise.all([
          studentService.getDashboardMetrics(),
          studentService.getQuestions({ limit: 6 }),
        ]);
        if (cancelled) return;
        setMetrics(metricsRes.data?.data || null);
        setRecommendedQuestions(questionsRes.data?.data?.questions || []);
      } catch {
        if (!cancelled) toast.error('Failed to load profile & dashboard metrics.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Easy':
        return <span className="badge-easy">Easy</span>;
      case 'Medium':
        return <span className="badge-medium">Medium</span>;
      default:
        return <span className="badge-hard">Hard</span>;
    }
  };

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const formatRelativeTime = (dateInput) => {
    if (!dateInput) return 'Recently';
    const past = new Date(dateInput).getTime();
    const diffMs = nowMs - past;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays}d ago`;
    const months = Math.floor(diffDays / 30);
    return `${months}mo ago`;
  };

  // Safe metric shortcuts
  const solved = metrics?.solved || {
    total: 0,
    easy: 0,
    medium: 0,
    hard: 0,
    attempted: 0,
    catalog: { total: 0, easy: 0, medium: 0, hard: 0 },
  };

  const ranking = metrics?.ranking || null;

  const streak = metrics?.streak || {
    currentStreak: 0,
    maxStreak: 0,
    totalActiveDays: 0,
  };

  const javaSolved = metrics?.languages?.java || 0;
  const cppSolved = metrics?.languages?.cpp || 0;
  const pythonSolved = metrics?.languages?.python || 0;
  const skills = metrics?.skills || { advanced: [], intermediate: [], fundamental: [] };
  const recentAccepted = metrics?.recentAccepted || [];

  // Donut SVG circumference math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const catalogTotal = Math.max(solved.catalog.total, 1);
  const solvedPercent = Math.min(100, Math.round((solved.total / catalogTotal) * 100));
  const strokeDashoffset = circumference - (solvedPercent / 100) * circumference;

  // Easy / Medium / Hard progress percentages
  const easyRatio = solved.catalog.easy > 0 ? Math.min(100, (solved.easy / solved.catalog.easy) * 100) : 0;
  const mediumRatio = solved.catalog.medium > 0 ? Math.min(100, (solved.medium / solved.catalog.medium) * 100) : 0;
  const hardRatio = solved.catalog.hard > 0 ? Math.min(100, (solved.hard / solved.catalog.hard) * 100) : 0;

  const studentName = metrics?.student?.fullName || user?.fullName || 'Student';
  const studentEmail = metrics?.student?.email || user?.email || '';
  const studentRoll = metrics?.student?.rollNumber || user?.rollNumber || '';
  const collegeName = metrics?.student?.collegeName || user?.collegeName || '';
  const departmentName = metrics?.student?.departmentName || user?.departmentName || '';
  const studentAvatar = metrics?.student?.avatar || user?.avatar || '';

  const initialLetter = studentName.charAt(0).toUpperCase() || 'S';

  const activeLanguages = useMemo(() => {
    const list = [
      { key: 'java', label: 'Java', color: 'bg-amber-500', count: javaSolved },
      { key: 'cpp', label: 'C++', color: 'bg-blue-500', count: cppSolved },
      { key: 'python', label: 'Python', color: 'bg-emerald-500', count: pythonSolved },
    ];
    return list.filter((item) => item.count > 0);
  }, [javaSolved, cppSolved, pythonSolved]);

  const recentAcceptedCard = (
          <div className="card p-5 space-y-4 border border-stone-300 dark:border-[#292524]">
            <div className="flex items-center justify-between border-b border-stone-300 dark:border-[#292524] pb-3.5">
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 tracking-tight">
                  <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400" /> Recent Accepted Solves
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 font-medium mt-0.5">
                  Latest problems successfully verified across Practice and Exam Assessments
                </p>
              </div>
              <Link
                to="/student/submissions"
                className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold font-ibm-mono inline-flex items-center gap-1 group"
              >
                All submissions <ArrowUpRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {loading ? (
              <TableRowsSkeleton rows={4} cols={4} />
            ) : recentAccepted.length === 0 ? (
              <div className="py-10 text-center text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                No accepted solutions yet. Solve a problem from the catalog or participate in an assessment!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm font-ibm-sans">
                  <thead className="text-[11px] uppercase text-stone-700 dark:text-stone-400 font-bold font-ibm-mono border-b border-stone-300 dark:border-[#292524]/70">
                    <tr>
                      <th className="py-2.5 px-3">Problem</th>
                      <th className="py-2.5 px-3 w-24">Difficulty</th>
                      <th className="py-2.5 px-3 w-36">Source</th>
                      <th className="py-2.5 px-3 w-24 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-300 dark:divide-[#292524]/60 font-ibm-sans">
                    {recentAccepted.map((item) => (
                      <tr
                        key={`${item.id}-${item.solvedAt}`}
                        className="hover:bg-amber-50/40 dark:hover:bg-[#1c1917]/60 transition-colors group"
                      >
                        <td className="py-3 px-3">
                          <Link
                            to={`/student/questions/${item.id}`}
                            className="font-semibold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors flex items-center gap-1.5"
                          >
                            <span>{item.title}</span>
                            <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-amber-600" />
                          </Link>
                          {item.language && (
                            <span className="text-[10px] font-ibm-mono text-stone-600 dark:text-stone-400 font-semibold uppercase mt-0.5 block">
                              Lang: {item.language}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {getDifficultyBadge(item.difficulty)}
                        </td>
                        <td className="py-3 px-3 text-xs font-ibm-mono">
                          {item.source === 'assessment' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/40 text-[11px] font-medium truncate max-w-[130px]" title={item.assessmentTitle || 'Assessment'}>
                              Exam: {item.assessmentTitle || 'Assessment'}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-400 border border-stone-300 dark:border-stone-700 text-[11px] font-semibold">
                              Practice
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right text-xs font-ibm-mono text-stone-600 dark:text-stone-400 font-medium whitespace-nowrap">
                          {formatRelativeTime(item.solvedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
  );

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Student Profile &amp; Dashboard
          </h2>
          <p className="text-stone-700 dark:text-stone-400 text-sm mt-0.5">
            Your personal coding progress, campus leaderboard standing, problem-solving analytics, and skills.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/student/questions" className="btn-primary btn-sm inline-flex items-center gap-1.5">
            <Code2 size={14} /> Explore Problems
          </Link>
          <Link to="/student/tests" className="btn-secondary btn-sm inline-flex items-center gap-1.5">
            <GraduationCap size={14} /> Assessments
          </Link>
          <button
            onClick={loadData}
            className="btn-secondary btn-sm cursor-pointer inline-flex items-center gap-1.5"
            title="Refresh Metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column LeetCode Profile Grid */}
      {loading && !metrics ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" aria-busy="true">
          <div className="lg:col-span-4 space-y-6">
            {['h-80', 'h-44', 'h-72'].map((h) => <div key={h} className={`${h} rounded-xl bg-stone-200 dark:bg-stone-800/60 animate-pulse`} />)}
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1].map((i) => <div key={i} className="h-64 rounded-xl bg-stone-200 dark:bg-stone-800/60 animate-pulse" />)}
            </div>
            {['h-52', 'h-72'].map((h) => <div key={h} className={`${h} rounded-xl bg-stone-200 dark:bg-stone-800/60 animate-pulse`} />)}
          </div>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* LEFT COLUMN: Identity, Ranks, Languages & Skill Topic Breakdown */}
        {/* ========================================================================= */}
        <div className="lg:col-span-4 space-y-6 dash-in">
          {/* Profile Identity Card */}
          <div className="card p-5 space-y-5 border border-stone-300 dark:border-[#292524]">
            <div className="flex items-start gap-4">
              {/* LeetCode styled Avatar */}
              <div className="relative shrink-0">
                {studentAvatar ? (
                  <img
                    src={studentAvatar}
                    alt={studentName}
                    className="w-16 h-16 rounded-2xl object-cover shadow-md border-2 border-amber-500/40 bg-stone-900"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 text-white font-extrabold text-2xl flex items-center justify-center shadow-md border-2 border-amber-500/40 font-ibm-mono">
                    {initialLetter}
                  </div>
                )}
                <div
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white dark:border-[#1c1917] flex items-center justify-center"
                  title="Active Coder"
                >
                  <Zap size={10} className="text-white fill-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 truncate tracking-tight">
                  {studentName}
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 font-ibm-mono truncate mt-0.5">
                  {studentRoll ? `Roll No: ${studentRoll}` : studentEmail}
                </p>
                {collegeName && (
                  <div className="flex items-center gap-1.5 mt-2 flex-wrap text-[11px] font-ibm-sans">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100/90 dark:bg-stone-800 text-stone-800 dark:text-stone-300 border border-stone-300 dark:border-stone-700">
                      <Building2 size={11} className="text-amber-700 dark:text-amber-400" />
                      <span className="truncate max-w-[140px]">{collegeName}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Edit Profile Action Button */}
            <button
              type="button"
              onClick={() => setIsEditProfileOpen(true)}
              className="w-full py-1.5 px-3 rounded-lg bg-stone-100/90 dark:bg-stone-800/80 hover:bg-amber-100 dark:hover:bg-amber-950/40 text-stone-800 dark:text-stone-300 hover:text-amber-800 dark:hover:text-amber-300 border border-stone-300 dark:border-stone-700/80 hover:border-amber-400 dark:hover:border-amber-700 text-xs font-semibold font-ibm-mono transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Edit3 size={13} />
              <span>Edit Profile</span>
            </button>

            {/* Department Badge */}
            {departmentName && (
              <div className="text-xs font-ibm-mono py-1.5 px-3 rounded-lg bg-stone-50 dark:bg-[#141210] border border-stone-300 dark:border-[#292524] flex items-center justify-between text-stone-700 dark:text-stone-400">
                <span className="flex items-center gap-1.5 font-semibold">
                  <GraduationCap size={13} className="text-stone-600 dark:text-stone-400" /> Dept:
                </span>
                <span className="font-semibold text-stone-900 dark:text-stone-200 truncate max-w-[160px]">
                  {departmentName}
                </span>
              </div>
            )}

            {/* LeetCode Style Campus Rank Badges */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-300 dark:border-[#292524]">
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-900/40 flex flex-col justify-between">
                <div className="flex items-center justify-between text-amber-900 dark:text-amber-300 text-xs font-bold">
                  <span>College Rank</span>
                  <Trophy size={14} className="text-amber-700 dark:text-amber-400" />
                </div>
                <div className="mt-2">
                  <div className="text-xl font-extrabold text-stone-900 dark:text-stone-100 font-ibm-mono">
                    {ranking ? `#${ranking.collegeRank}` : '—'}
                  </div>
                  <div className="text-[10px] text-amber-900 dark:text-amber-400 font-ibm-mono font-semibold mt-0.5">
                    {ranking
                      ? `of ${ranking.totalCollegeStudents} students (${ranking.rankPercentile})`
                      : 'Loading ranking...'}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/20 border border-blue-300 dark:border-blue-900/40 flex flex-col justify-between">
                <div className="flex items-center justify-between text-blue-900 dark:text-blue-300 text-xs font-bold">
                  <span>Dept Rank</span>
                  <Award size={14} className="text-blue-700 dark:text-blue-400" />
                </div>
                <div className="mt-2">
                  <div className="text-xl font-extrabold text-stone-900 dark:text-stone-100 font-ibm-mono">
                    {ranking ? `#${ranking.departmentRank}` : '—'}
                  </div>
                  <div className="text-[10px] text-blue-900 dark:text-blue-400 font-ibm-mono font-semibold mt-0.5">
                    {ranking ? `of ${ranking.totalDepartmentStudents} in Dept` : 'Loading ranking...'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Languages Breakdown Card */}
          <div className="card p-5 space-y-3.5 border border-stone-300 dark:border-[#292524]">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-400 font-ibm-mono flex items-center gap-1.5">
                <Cpu size={14} className="text-amber-700 dark:text-amber-400" /> Languages Used
              </h4>
              {activeLanguages.length > 0 && (
                <span className="text-[11px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono">
                  {activeLanguages.length} active
                </span>
              )}
            </div>

            <div className="space-y-2 font-ibm-sans">
              {activeLanguages.length === 0 ? (
                <div className="py-3 text-center text-stone-500 dark:text-stone-400 text-xs italic font-ibm-sans">
                  No language activity yet. Solve questions in Java, Python, or C++ to view your breakdown.
                </div>
              ) : (
                activeLanguages.map((lang) => (
                  <div
                    key={lang.key}
                    className="flex items-center justify-between p-2 rounded-lg bg-stone-50 dark:bg-[#141210] border border-stone-300 dark:border-stone-800 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${lang.color}`} />
                      <span className="font-semibold text-stone-800 dark:text-stone-200">{lang.label}</span>
                    </div>
                    <span className="font-ibm-mono text-stone-700 dark:text-stone-400 font-medium">
                      <strong className="text-stone-900 dark:text-stone-100 font-bold">{lang.count}</strong> solved
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Skills / Topics Solved Card (Matching LeetCode in Images 3 & 4) */}
          <div className="card p-5 space-y-4 border border-stone-300 dark:border-[#292524]">
            <div className="flex items-center justify-between border-b border-stone-300 dark:border-[#292524] pb-3">
              <div>
                <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 tracking-tight">
                  <Layers size={15} className="text-amber-700 dark:text-amber-400" /> Solved Skills &amp; Topics
                </h4>
                <p className="text-[11px] text-stone-600 dark:text-stone-400 font-medium mt-0.5">
                  Click any topic to practice challenges
                </p>
              </div>
            </div>

            {/* Advanced Skills */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  Advanced
                </span>
                <span className="text-[11px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono">
                  {skills.advanced.reduce((sum, s) => sum + s.count, 0)} solves
                </span>
              </div>

              {skills.advanced.length === 0 ? (
                <p className="text-[11px] text-stone-500 dark:text-stone-400 italic">No advanced problems solved yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(showAllAdvanced ? skills.advanced : skills.advanced.slice(0, 4)).map((s) => (
                    <button
                      key={s.tag}
                      type="button"
                      onClick={() => navigate(`/student/questions?tag=${encodeURIComponent(s.tag)}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-ibm-sans bg-stone-100/90 dark:bg-stone-800/80 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-stone-800 dark:text-stone-300 hover:text-rose-700 dark:hover:text-rose-300 border border-stone-300 dark:border-stone-700/60 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer"
                    >
                      <span>{s.title}</span>
                      <span className="font-ibm-mono text-[10px] text-stone-600 dark:text-stone-500 font-semibold">
                        ×{s.count}
                      </span>
                    </button>
                  ))}
                  {skills.advanced.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllAdvanced((prev) => !prev)}
                      className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-0.5 ml-1 font-ibm-mono cursor-pointer"
                    >
                      {showAllAdvanced ? (
                        <>Show less <ChevronUp size={12} /></>
                      ) : (
                        <>+{skills.advanced.length - 4} more <ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Intermediate Skills */}
            <div className="space-y-2 pt-2 border-t border-stone-300 dark:border-stone-800/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  Intermediate
                </span>
                <span className="text-[11px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono">
                  {skills.intermediate.reduce((sum, s) => sum + s.count, 0)} solves
                </span>
              </div>

              {skills.intermediate.length === 0 ? (
                <p className="text-[11px] text-stone-500 dark:text-stone-400 italic">No intermediate problems solved yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(showAllIntermediate ? skills.intermediate : skills.intermediate.slice(0, 4)).map((s) => (
                    <button
                      key={s.tag}
                      type="button"
                      onClick={() => navigate(`/student/questions?tag=${encodeURIComponent(s.tag)}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-ibm-sans bg-stone-100/90 dark:bg-stone-800/80 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-stone-800 dark:text-stone-300 hover:text-amber-800 dark:hover:text-amber-300 border border-stone-300 dark:border-stone-700/60 hover:border-amber-300 dark:hover:border-amber-800 transition-colors cursor-pointer"
                    >
                      <span>{s.title}</span>
                      <span className="font-ibm-mono text-[10px] text-stone-600 dark:text-stone-500 font-semibold">
                        ×{s.count}
                      </span>
                    </button>
                  ))}
                  {skills.intermediate.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setShowAllIntermediate((prev) => !prev)}
                      className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-0.5 ml-1 font-ibm-mono cursor-pointer"
                    >
                      {showAllIntermediate ? (
                        <>Show less <ChevronUp size={12} /></>
                      ) : (
                        <>+{skills.intermediate.length - 4} more <ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Fundamental Skills */}
            <div className="space-y-2 pt-2 border-t border-stone-300 dark:border-stone-800/50">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Fundamental
                </span>
                <span className="text-[11px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono">
                  {skills.fundamental.reduce((sum, s) => sum + s.count, 0)} solves
                </span>
              </div>

              {skills.fundamental.length === 0 ? (
                <p className="text-[11px] text-stone-500 dark:text-stone-400 italic">No fundamental problems solved yet.</p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(showAllFundamental ? skills.fundamental : skills.fundamental.slice(0, 5)).map((s) => (
                    <button
                      key={s.tag}
                      type="button"
                      onClick={() => navigate(`/student/questions?tag=${encodeURIComponent(s.tag)}`)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-ibm-sans bg-stone-100/90 dark:bg-stone-800/80 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-stone-800 dark:text-stone-300 hover:text-emerald-800 dark:hover:text-emerald-300 border border-stone-300 dark:border-stone-700/60 hover:border-emerald-300 dark:hover:border-emerald-800 transition-colors cursor-pointer"
                    >
                      <span>{s.title}</span>
                      <span className="font-ibm-mono text-[10px] text-stone-600 dark:text-stone-500 font-semibold">
                        ×{s.count}
                      </span>
                    </button>
                  ))}
                  {skills.fundamental.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllFundamental((prev) => !prev)}
                      className="text-[11px] text-amber-700 dark:text-amber-400 hover:underline inline-flex items-center gap-0.5 ml-1 font-ibm-mono cursor-pointer"
                    >
                      {showAllFundamental ? (
                        <>Show less <ChevronUp size={12} /></>
                      ) : (
                        <>+{skills.fundamental.length - 5} more <ChevronDown size={12} /></>
                      )}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          {/* Personalized recommendations replace the general list only when real learning evidence exists */}
          {personalized.length > 0 ? (
            <div className="card p-5 space-y-3 border border-stone-300 dark:border-[#292524]">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 tracking-tight">
                  <BookOpen size={16} className="text-amber-700 dark:text-amber-400" /> Recommended for you
                </h3>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">
                  You are at {{ beginner: 'Newbie', intermediate: 'Intermediate', advanced: 'Pro' }[insights.learning.level] || 'your level'}
                  {insights.learning.levelProgress ? ` · ${insights.learning.levelProgress.completed}/${insights.learning.levelProgress.total} tasks done` : ''}. Your weakest topics:
                </p>
              </div>
              <ul className="divide-y divide-stone-200 dark:divide-stone-800">
                {personalized.map((r) => {
                  const score = insights.learning.mastery?.find((m) => m.topicId === r.topicId)?.score ?? 0;
                  return (
                    <li key={r.topicId}>
                      <Link to="/student/practice?tab=learning" className="flex items-center justify-between gap-3 py-2.5 group">
                        <span className="min-w-0 flex-1">
                          <strong className="flex items-center gap-2 text-sm text-stone-900 dark:text-stone-100"><span className="truncate">{r.title}</span>
                            <span className={`shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded ${score < 40 ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-amber-500/15 text-amber-700 dark:text-amber-400'}`}>{score < 40 ? 'Weak' : 'Improving'} · {score}%</span>
                          </strong>
                          <span className="mt-1.5 block h-1 rounded-full bg-stone-200 dark:bg-stone-800"><span className={`block h-full rounded-full ${score < 40 ? 'bg-red-500' : 'bg-amber-500'}`} style={{ width: `${score}%` }} /></span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">Practice <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" /></span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
          <div className="card p-5 space-y-4 border border-stone-300 dark:border-[#292524]">
            <div className="flex items-center justify-between border-b border-stone-300 dark:border-[#292524] pb-3">
              <div>
                <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 tracking-tight">
                  <BookOpen size={16} className="text-amber-700 dark:text-amber-400" /> Recommended Challenges
                </h3>
                <p className="text-xs text-stone-600 dark:text-stone-400 font-medium mt-0.5">
                  Pick a problem and sharpen your algorithms
                </p>
              </div>
              <Link
                to="/student/questions"
                className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold font-ibm-mono inline-flex items-center gap-1 group"
              >
                Browse catalog <ArrowUpRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            {loading ? (
              <CardGridSkeleton count={3} />
            ) : recommendedQuestions.length === 0 ? (
              <div className="py-6 text-center text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
                No new challenges found.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3.5">
                {recommendedQuestions.slice(0, 3).map((q) => (
                  <Link
                    key={q._id}
                    to={`/student/questions/${q._id}`}
                    className="p-3.5 rounded-xl bg-stone-50/70 dark:bg-[#141210] hover:bg-amber-50/40 dark:hover:bg-[#1c1917] border border-stone-300 dark:border-stone-800 hover:border-amber-400/50 dark:hover:border-amber-600/50 transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        {getDifficultyBadge(q.difficulty)}
                        <span className="text-[10px] font-ibm-mono text-stone-600 dark:text-stone-400 font-semibold uppercase">
                          {q.tags?.[0] || 'core'}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-1 font-ibm-sans">
                        {q.title}
                      </h4>
                      <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mt-1 leading-relaxed">
                        {q.description}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-stone-300 dark:border-stone-800/80 mt-3 flex items-center justify-between text-xs font-ibm-mono">
                      <span className="text-stone-600 dark:text-stone-400 font-medium text-[11px]">
                        {q.timeLimitMs ? `${(q.timeLimitMs / 1000).toFixed(1)}s CPU` : 'Timed Judge'}
                      </span>
                      <span className="text-amber-700 dark:text-amber-400 group-hover:text-amber-800 dark:hover:text-amber-300 font-semibold inline-flex items-center gap-1 text-[11px]">
                        Solve <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* RIGHT COLUMN: LeetCode Donut Progress, Streak & Recent AC List */}
        {/* ========================================================================= */}
        <div className="lg:col-span-8 space-y-6 dash-in">
          {/* Top Row: Problems Solved Donut & Coding Streak */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* LeetCode Donut Breakdown Card (Span 7) */}
            <div className="md:col-span-7 card p-5 border border-stone-300 dark:border-[#292524] flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-stone-300 dark:border-[#292524]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-400 font-ibm-mono flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" /> Solved Problems
                </h4>
                <span className="text-xs font-ibm-mono text-stone-600 dark:text-stone-400 font-semibold">
                  {solved.attempted} Attempting
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 py-4">
                {/* SVG Donut Ring */}
                <div className="relative flex items-center justify-center shrink-0">
                  <svg className="w-32 h-32 -rotate-90 transform" viewBox="0 0 100 100">
                    {/* Background Ring */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      className="stroke-stone-300 dark:stroke-stone-800"
                      strokeWidth="8"
                      fill="transparent"
                    />
                    {/* Progress Ring */}
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      className="stroke-amber-600 dark:stroke-amber-500 transition-all duration-1000 ease-out"
                      strokeWidth="8"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono tracking-tight leading-none">
                      {solved.total}
                    </span>
                    <span className="text-[10px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono mt-1">
                      /{solved.catalog.total} Solved
                    </span>
                  </div>
                </div>

                {/* Difficulty Bars */}
                <div className="flex-1 w-full space-y-3 font-ibm-sans">
                  {/* Easy */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">Easy</span>
                      <span className="font-ibm-mono text-stone-700 dark:text-stone-400 text-xs font-medium">
                        <strong className="text-stone-900 dark:text-stone-100">{solved.easy}</strong>/{solved.catalog.easy}
                      </span>
                    </div>
                    <div className="w-full bg-stone-300 dark:bg-stone-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${easyRatio}%` }}
                      />
                    </div>
                  </div>

                  {/* Medium */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">Medium</span>
                      <span className="font-ibm-mono text-stone-700 dark:text-stone-400 text-xs font-medium">
                        <strong className="text-stone-900 dark:text-stone-100">{solved.medium}</strong>/{solved.catalog.medium}
                      </span>
                    </div>
                    <div className="w-full bg-stone-300 dark:bg-stone-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${mediumRatio}%` }}
                      />
                    </div>
                  </div>

                  {/* Hard */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold text-rose-700 dark:text-rose-400">Hard</span>
                      <span className="font-ibm-mono text-stone-700 dark:text-stone-400 text-xs font-medium">
                        <strong className="text-stone-900 dark:text-stone-100">{solved.hard}</strong>/{solved.catalog.hard}
                      </span>
                    </div>
                    <div className="w-full bg-stone-300 dark:bg-stone-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-rose-500 h-full rounded-full transition-all duration-700"
                        style={{ width: `${hardRatio}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Streak & Active Days Card (Span 5) */}
            <div className="md:col-span-5 card p-5 border border-stone-300 dark:border-[#292524] flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3 border-b border-stone-300 dark:border-[#292524]">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700 dark:text-stone-400 font-ibm-mono flex items-center gap-1.5">
                  <Flame size={15} className="text-amber-600 fill-amber-500/30" /> Daily Streak
                </h4>
                <span className="text-[10px] text-stone-600 dark:text-stone-400 font-semibold font-ibm-mono">Consistency</span>
              </div>

              <div className="py-4 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border border-amber-400 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
                    <Flame size={26} className="fill-amber-500/20 animate-pulse" />
                  </div>
                  <div>
                    <div className="text-2xl font-black text-stone-900 dark:text-stone-100 font-ibm-mono leading-tight flex items-center gap-2">
                      {streak.currentStreak} <span className="text-sm font-semibold text-stone-600 dark:text-stone-400">Days</span>
                    </div>
                    <p className="text-xs text-amber-800 dark:text-amber-400 font-semibold">
                      {streak.currentStreak > 0 ? 'Coding streak active! Keep going.' : 'Solve a problem today to ignite streak!'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-stone-300 dark:border-[#292524]/80 text-xs font-ibm-mono">
                  <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-[#141210] border border-stone-300 dark:border-stone-800">
                    <span className="text-stone-600 dark:text-stone-400 text-[10px] font-semibold block">Max Streak</span>
                    <span className="font-bold text-stone-900 dark:text-stone-200 text-sm">
                      {streak.maxStreak} Days
                    </span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-stone-50 dark:bg-[#141210] border border-stone-300 dark:border-stone-800">
                    <span className="text-stone-600 dark:text-stone-400 text-[10px] font-semibold block">Total Active</span>
                    <span className="font-bold text-stone-900 dark:text-stone-200 text-sm">
                      {streak.totalActiveDays} Days
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {insights?.heatmap && <CodingActivityCard days={insights.heatmap} />}

          {/* Learning summary sits in this column so it fills the space beside the (taller) left column */}
          {insights?.learning && <LearningMiddle learning={insights.learning} stacked />}
        </div>
      </div>
      )}

      {/* Middle & bottom sections: learning summary, activity, assessments, languages (real backend data) */}
      <DashboardInsights onInsights={setInsights} recentSlot={recentAcceptedCard} learningInColumn />

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        currentData={{
          ...metrics?.student,
          avatar: studentAvatar,
        }}
        onProfileUpdated={(updated) => {
          setMetrics((prev) =>
            prev
              ? {
                  ...prev,
                  student: { ...prev.student, ...updated },
                }
              : prev
          );
        }}
      />
    </div>
  );
};

export default function StudentDashboardPage() {
  const { user } = useAuth();
  return user?.tenantKind === 'micro_hub' ? <StudentAssessmentListPage /> : <CollegeStudentDashboardPage />;
}
