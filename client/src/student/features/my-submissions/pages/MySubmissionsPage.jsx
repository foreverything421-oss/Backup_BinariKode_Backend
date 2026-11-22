import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList, CheckCircle2, XCircle, AlertCircle, Clock,
  Eye, X, ChevronLeft, ChevronRight, RefreshCw, MessageSquare, Terminal
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import toast from 'react-hot-toast';

const MySubmissionsPage = () => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchSubmissions = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const res = await studentService.getMySubmissions({ page, limit: pagination.limit });
      setSubmissions(res.data.data.submissions || []);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error('Failed to load submissions history.');
    } finally {
      setLoading(false);
    }
  }, [pagination.limit]);

  useEffect(() => {
    fetchSubmissions(1);
  }, [fetchSubmissions]);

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
          onClick={() => fetchSubmissions(pagination.page)}
          className="btn-secondary btn-sm"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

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
                  <td colSpan={7} className="py-12 text-center text-stone-500 dark:text-stone-400">
                    <div className="spinner w-8 h-8 mx-auto mb-2" />
                    Loading submission records...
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

        {/* Pagination Bar */}
        {!loading && pagination.total > 0 && (
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 text-xs text-stone-600 dark:text-stone-300 font-ibm-mono">
            <div>
              Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} submissions
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchSubmissions(pagination.page - 1)}
                className="btn-secondary btn-sm disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Previous
              </button>
              <span className="px-2 font-medium text-stone-800 dark:text-stone-200">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchSubmissions(pagination.page + 1)}
                className="btn-secondary btn-sm disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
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
