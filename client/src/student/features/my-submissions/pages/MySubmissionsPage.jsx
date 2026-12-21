import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, CheckCircle2, XCircle, AlertCircle, Clock,
  Bookmark, Eye, X, RefreshCw, MessageSquare, Terminal
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import { TableRowsSkeleton } from '@/shared/components/DashboardSkeletons';
import { useInfiniteScroll } from '@/shared/hooks/useInfiniteScroll';
import toast from 'react-hot-toast';
import { useSolveLater } from '../../solve-later/hooks/useSolveLater';

const PAGE_SIZE = 25;

const MySubmissionsPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const isFetchingRef = useRef(false);
  const savedQuestions = useSolveLater(submissions.map(sub => sub.questionId?._id));

  const fetchSubmissions = useCallback(async (page = 1, append = false) => {
    if (append && isFetchingRef.current) return;
    isFetchingRef.current = true;
    if (append) setLoadingMore(true);
    else setLoading(true);

    try {
      const res = await studentService.getMySubmissions({ page, limit: PAGE_SIZE });
      const incoming = res.data.data.submissions || [];
      const nextPagination = res.data.data.pagination || { page, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };

      setSubmissions((prev) => {
        if (!append) return incoming;
        const seen = new Set(prev.map((s) => s._id));
        return [...prev, ...incoming.filter((s) => !seen.has(s._id))];
      });
      setPagination(nextPagination);
    } catch {
      toast.error('Failed to load submissions history.');
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await studentService.getMySubmissions({ page: 1, limit: PAGE_SIZE });
        if (cancelled) return;
        const incoming = res.data.data.submissions || [];
        const nextPagination = res.data.data.pagination || { page: 1, limit: PAGE_SIZE, total: incoming.length, totalPages: 1 };
        setSubmissions(incoming);
        setPagination(nextPagination);
      } catch {
        if (!cancelled) toast.error('Failed to load submissions history.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const hasMore = pagination.page < pagination.totalPages;
  const loadMoreRef = useInfiniteScroll({
    hasMore,
    loading,
    loadingMore,
    onLoadMore: () => fetchSubmissions(pagination.page + 1, true),
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted':
        return (
          <span className="badge-accepted">
            <CheckCircle2 size={12} /> Accepted
          </span>
        );
      case 'wrong_answer':
        return (
          <span className="badge-wrong-answer">
            <XCircle size={12} /> Wrong Answer
          </span>
        );
      case 'compile_error':
        return (
          <span className="badge-error">
            <AlertCircle size={12} /> Compile Error
          </span>
        );
      case 'time_limit_exceeded':
        return (
          <span className="badge-medium">
            <Clock size={12} /> TLE
          </span>
        );
      default:
        return (
          <span className="badge-pending">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <Terminal className="text-amber-700 dark:text-amber-400" size={24} />
            My Submission History
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            Review your previous code submissions, compiler verdicts, and instructor feedback.
          </p>
        </div>
        <button
          onClick={() => fetchSubmissions(1, false)}
          className="btn-secondary btn-sm"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {savedQuestions.error && <div role="alert" className="text-sm">Could not load saved status. <button className="btn-secondary btn-sm" onClick={savedQuestions.refresh}>Retry</button></div>}
      {/* Table */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm font-ibm-sans">
            <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
              <tr>
                <th className="px-5 py-3.5">Problem</th>
                <th className="px-5 py-3.5">Result</th>
                <th className="px-5 py-3.5">Test Cases</th>
                <th className="px-5 py-3.5">Language</th>
                <th className="px-5 py-3.5">Instructor Review</th>
                <th className="px-5 py-3.5">Submitted</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-0">
                    <TableRowsSkeleton rows={8} cols={7} />
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                    <ClipboardList size={36} className="mx-auto mb-2 opacity-40 text-stone-400" />
                    No submissions found. Solve a challenge from the catalog to see your attempts here.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub._id} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                    <td className="px-5 py-3.5">
                      <Link
                        to={`/student/questions/${sub.questionId?._id}`}
                        className="font-semibold text-stone-900 dark:text-stone-100 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
                      >
                        {sub.questionId?.title || 'Unknown Problem'}
                      </Link>
                      <span className="block text-[11px] font-ibm-mono text-stone-400 dark:text-stone-500 capitalize mt-0.5">
                        {sub.questionId?.difficulty}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {getStatusBadge(sub.status)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-700 dark:text-stone-300 font-ibm-mono">
                      {sub.evaluation?.passedTests ?? 0} / {sub.evaluation?.totalTests ?? 0}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-stone-600 dark:text-stone-400 uppercase font-ibm-mono">
                      {sub.language}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-ibm-mono">
                      {sub.teacherReview?.status === 'reviewed' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                          <MessageSquare size={13} /> Reviewed
                        </span>
                      ) : (
                        <span className="text-stone-400 dark:text-stone-500">Pending</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-ibm-mono text-stone-500 dark:text-stone-400">
                      {new Date(sub.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        className="btn-secondary btn-sm mr-2"
                        disabled={!savedQuestions.states[sub.questionId?._id]?.visible || savedQuestions.pending[sub.questionId?._id]}
                        aria-pressed={Boolean(savedQuestions.states[sub.questionId?._id]?.saved)}
                        onClick={() => savedQuestions.toggle(sub.questionId?._id)}
                      >
                        <Bookmark size={13} /> {savedQuestions.pending[sub.questionId?._id] ? 'Saving…' : savedQuestions.states[sub.questionId?._id]?.saved ? 'Saved' : 'Solve later'}
                      </button>
                      <button
                        onClick={() => setSelectedSubmission(sub)}
                        className="btn-ghost btn-sm text-xs font-ibm-mono text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 cursor-pointer"
                      >
                        <Eye size={13} /> Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {loadingMore && (
          <div className="border-t border-[#e0dbce]/60 dark:border-[#292524]/60">
            <TableRowsSkeleton rows={4} cols={7} />
          </div>
        )}

        <div ref={loadMoreRef} className="h-1" />

        {/* Status Footer */}
        {!loading && pagination.total > 0 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
            <div>
              Loaded {submissions.length} of {pagination.total} submissions
            </div>
            <div className="text-stone-500 dark:text-stone-400">
              {loadingMore ? 'Loading more submissions...' : hasMore ? 'Scroll down to load more' : 'All submissions loaded'}
            </div>
          </div>
        )}
      </div>

      {/* Code Inspection Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-2xl w-full relative animate-slide-up max-h-[85vh] flex flex-col p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  {selectedSubmission.questionId?.title}
                </h3>
                <span className="text-xs text-stone-500 dark:text-stone-400 uppercase font-ibm-mono">
                  {selectedSubmission.language} • {new Date(selectedSubmission.createdAt).toLocaleString()}
                </span>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            {selectedSubmission.teacherReview?.feedback && (
              <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-lg text-xs text-amber-900 dark:text-amber-300">
                <strong>Instructor Feedback: </strong>
                {selectedSubmission.teacherReview.feedback}
              </div>
            )}

            <div className="flex-1 overflow-y-auto mt-4">
              <pre className="bg-[#f6f4ee] dark:bg-[#0c0a09] p-4 rounded-xl border border-[#e0dbce] dark:border-[#292524] font-ibm-mono text-xs text-stone-800 dark:text-stone-200 whitespace-pre-wrap leading-relaxed">
                {selectedSubmission.sourceCode}
              </pre>
            </div>

            <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] flex justify-end">
              <button
                onClick={() => setSelectedSubmission(null)}
                className="btn-secondary btn-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MySubmissionsPage;
