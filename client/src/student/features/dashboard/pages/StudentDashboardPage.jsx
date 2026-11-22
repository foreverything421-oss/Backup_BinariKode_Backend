import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2, CheckCircle2, Clock, Terminal, BookOpen,
  ArrowRight, RefreshCw, ArrowUpRight
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import toast from 'react-hot-toast';

const StudentDashboardPage = () => {
  const [questions, setQuestions] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const [attemptedCount, setAttemptedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await studentService.getQuestions({ limit: 6 });
      const qList = res.data.data.questions || [];
      setQuestions(qList);
      setTotalQuestions(res.data.data.pagination?.total || 0);

      const solved = qList.filter((q) => q.userStatus === 'accepted').length;
      const attempted = qList.filter((q) => q.userStatus === 'attempted').length;
      setSolvedCount(solved);
      setAttemptedCount(attempted);
    } catch (err) {
      toast.error('Failed to load student dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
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

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            Student Overview
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-0.5">
            Track your coding progress, solved challenges, and recent practice problems.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/student/questions" className="btn-primary btn-sm">
            <Code2 size={14} /> Explore Problems
          </Link>
          <button
            onClick={loadData}
            className="btn-secondary btn-sm cursor-pointer"
            title="Refresh Metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Available Challenges</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300">
              <BookOpen size={16} />
            </div>
          </div>
          <div className="stat-value">{loading ? '...' : totalQuestions}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">Published in catalog</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Problems Solved</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="stat-value text-emerald-700 dark:text-emerald-400">{loading ? '...' : solvedCount}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">All test cases passed</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Attempted</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <Clock size={16} />
            </div>
          </div>
          <div className="stat-value text-amber-800 dark:text-amber-400">{loading ? '...' : attemptedCount}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">Evaluations in progress</p>
        </div>
      </div>

      {/* Featured Questions Section */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-4">
          <div>
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 tracking-tight">Recommended Challenges</h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">Start practicing with current assignments</p>
          </div>
          <Link
            to="/student/questions"
            className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 font-semibold font-ibm-mono inline-flex items-center gap-1 group"
          >
            Browse all catalog <ArrowUpRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-stone-500 dark:text-stone-400 text-xs">
            <div className="spinner w-6 h-6 mx-auto mb-2" />
            Loading challenges...
          </div>
        ) : questions.length === 0 ? (
          <div className="py-10 text-center text-stone-500 dark:text-stone-400 text-xs font-ibm-mono">
            No published problems available right now. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {questions.map((q) => (
              <Link
                key={q._id}
                to={`/student/questions/${q._id}`}
                className="p-4 bg-[#f6f4ee]/60 dark:bg-[#1c1917]/50 hover:bg-white dark:hover:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] hover:border-[#cac4b5] dark:hover:border-stone-700 hover:shadow-sm rounded-lg transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    {getDifficultyBadge(q.difficulty)}
                    <span className="text-[11px] font-ibm-mono text-stone-500 dark:text-stone-400 uppercase">
                      {q.tags?.[0] || 'core'}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors line-clamp-1 font-ibm-sans">
                    {q.title}
                  </h4>
                  <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 mt-1.5 leading-relaxed">
                    {q.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] mt-3.5 flex items-center justify-between text-xs font-ibm-mono">
                  <span className="text-stone-500 dark:text-stone-400">5.0s CPU limit</span>
                  <span className="text-amber-700 dark:text-amber-400 group-hover:text-amber-800 dark:group-hover:text-amber-300 font-semibold inline-flex items-center gap-1">
                    Open <ArrowRight size={12} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboardPage;
