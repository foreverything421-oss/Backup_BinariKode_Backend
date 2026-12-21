import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft, Users, CheckCircle2, XCircle, AlertCircle, Clock,
  MessageSquare, X, Send, RefreshCw,
  TrendingUp, UserCheck, UserX, FileCode2
} from 'lucide-react';
import { teacherService } from '@/teacher/services/teacherService';
import { useTheme } from '@/shared/hooks/useTheme';
import toast from 'react-hot-toast';

const QuestionDashboardPage = () => {
  const { id } = useParams();
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('submitted'); // submitted | pending

  // Review modal states
  const [selectedSubmissionId, setSelectedSubmissionId] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [submissionDetails, setSubmissionDetails] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teacherService.getQuestionDashboard(id);
      setData(res.data.data);
    } catch {
      toast.error('Failed to load question dashboard.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await teacherService.getQuestionDashboard(id);
        if (!cancelled) setData(res.data.data);
      } catch {
        if (!cancelled) toast.error('Failed to load question dashboard.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  // Open review modal
  const handleOpenReview = async (submissionId) => {
    setSelectedSubmissionId(submissionId);
    setReviewLoading(true);
    try {
      const res = await teacherService.getSubmission(submissionId);
      setSubmissionDetails(res.data.data);
      setFeedback(res.data.data.teacherReview?.feedback || '');
    } catch {
      toast.error('Failed to load submission details.');
      setSelectedSubmissionId(null);
    } finally {
      setReviewLoading(false);
    }
  };

  // Submit teacher review
  const handleSubmitReview = async () => {
    if (!selectedSubmissionId) return;
    setSubmittingReview(true);
    try {
      await teacherService.reviewSubmission(selectedSubmissionId, {
        feedback,
        status: 'reviewed',
      });
      toast.success('Review and feedback saved successfully!');
      setSelectedSubmissionId(null);
      fetchDashboard();
    } catch {
      toast.error('Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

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
        return <span className="badge-pending">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 font-ibm-sans">
        <div className="spinner w-8 h-8 mx-auto mb-2" />
        Loading question analytics and submission data...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card text-center py-16 font-ibm-sans">
        <h3 className="text-stone-900 dark:text-stone-100 font-bold text-lg">Question not found</h3>
        <Link to="/teacher/questions" className="btn-secondary mt-4 inline-flex">
          Back to Questions
        </Link>
      </div>
    );
  }

  const { question, metrics, submittedStudents, pendingStudents } = data;

  return (
    <div className="space-y-6 animate-fade-in pb-16 font-ibm-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#e0dbce] dark:border-[#292524] pb-5">
        <div className="flex items-center gap-3">
          <Link
            to="/teacher/questions"
            className="p-2 rounded-lg bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`badge ${
                question.difficulty === 'Easy' ? 'badge-easy' : question.difficulty === 'Medium' ? 'badge-medium' : 'badge-hard'
              }`}>
                {question.difficulty}
              </span>
              <span className={`text-[11px] px-2 py-0.5 rounded font-ibm-mono uppercase font-semibold border ${
                question.status === 'published' ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 border-emerald-300 dark:border-emerald-800/50' : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-800/50'
              }`}>
                {question.status}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight">
              {question.title} — Submissions & Monitoring
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 font-ibm-mono">
          <button
            onClick={fetchDashboard}
            className="btn-secondary btn-sm"
            title="Refresh analytics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <Link
            to={`/teacher/questions/${question._id}/edit`}
            className="btn-primary btn-sm"
          >
            Edit Question
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Enrolled Cohort</span>
            <div className="w-8 h-8 rounded-lg bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 flex items-center justify-center text-stone-700 dark:text-stone-300">
              <Users size={16} />
            </div>
          </div>
          <div className="stat-value">{metrics.totalStudents}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">Total registered students</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Submitted</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/50 flex items-center justify-center text-emerald-700 dark:text-emerald-400">
              <UserCheck size={16} />
            </div>
          </div>
          <div className="stat-value text-emerald-700 dark:text-emerald-400">{metrics.submittedCount}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{metrics.submissionRate}% completion rate</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Pending Submissions</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <UserX size={16} />
            </div>
          </div>
          <div className="stat-value text-amber-800 dark:text-amber-400">{metrics.pendingCount}</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">Students yet to submit</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <span className="stat-label">Acceptance Rate</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="stat-value text-amber-800 dark:text-amber-400">{metrics.acceptanceRate}%</div>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{metrics.acceptedCount} students solved</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card p-4 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-stone-800 dark:text-stone-200 font-semibold">Cohort Submission Progress</span>
          <span className="text-stone-500 dark:text-stone-400 font-ibm-mono">
            {metrics.submittedCount} of {metrics.totalStudents} submitted ({metrics.submissionRate}%)
          </span>
        </div>
        <div className="w-full bg-[#edeae1] dark:bg-[#1c1917] rounded-full h-2.5 overflow-hidden">
          <div
            className="bg-amber-600 dark:bg-amber-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${metrics.submissionRate}%` }}
          />
        </div>
      </div>

      {/* Tabs Section */}
      <div className="card p-0 overflow-hidden shadow-sm">
        <div className="flex items-center border-b border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee] dark:bg-[#1c1917] px-4 text-xs font-semibold font-ibm-mono">
          <button
            onClick={() => setActiveTab('submitted')}
            className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'submitted'
                ? 'border-amber-700 dark:border-amber-400 text-stone-900 dark:text-stone-100 font-bold'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <UserCheck size={14} className="text-emerald-700 dark:text-emerald-400" />
            Submitted Students ({submittedStudents.length})
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-3 px-4 border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'pending'
                ? 'border-amber-700 dark:border-amber-400 text-stone-900 dark:text-stone-100 font-bold'
                : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
            }`}
          >
            <UserX size={14} className="text-amber-800 dark:text-amber-400" />
            Pending / Not Submitted ({pendingStudents.length})
          </button>
        </div>

        {/* Tab 1: Submitted Students Table */}
        {activeTab === 'submitted' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-ibm-sans">
              <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Roll Number</th>
                  <th className="px-5 py-3.5">Attempts</th>
                  <th className="px-5 py-3.5">Latest Status</th>
                  <th className="px-5 py-3.5">Review Status</th>
                  <th className="px-5 py-3.5">Submitted At</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
                {submittedStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                      No students have submitted code for this challenge yet.
                    </td>
                  </tr>
                ) : (
                  submittedStudents.map((item) => (
                    <tr key={item.student._id} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-stone-900 dark:text-stone-100">{item.student.fullName}</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">{item.student.email}</div>
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                        {item.student.rollNumber || <span className="text-stone-400 dark:text-stone-500">—</span>}
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-xs text-stone-700 dark:text-stone-300">
                        {item.submissionsCount} attempt(s)
                      </td>
                      <td className="px-5 py-3.5">
                        {getStatusBadge(item.latestStatus)}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-ibm-mono">
                        {item.reviewStatus === 'reviewed' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                            <CheckCircle2 size={13} /> Reviewed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-800 dark:text-amber-400 font-semibold">
                            <Clock size={13} /> Needs Review
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-stone-500 dark:text-stone-400 font-ibm-mono text-xs">
                        {new Date(item.lastSubmittedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleOpenReview(item.latestSubmissionId)}
                          className="btn-primary btn-sm text-xs font-ibm-mono cursor-pointer"
                        >
                          <FileCode2 size={13} /> Inspect & Review
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Pending Students Table */}
        {activeTab === 'pending' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-ibm-sans">
              <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
                <tr>
                  <th className="px-5 py-3.5">Student Name</th>
                  <th className="px-5 py-3.5">Roll Number</th>
                  <th className="px-5 py-3.5">Email Address</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60 font-ibm-sans">
                {pendingStudents.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-emerald-700 dark:text-emerald-400 font-ibm-mono text-xs">
                      [OK] 100% submission rate. Every enrolled student has submitted this question.
                    </td>
                  </tr>
                ) : (
                  pendingStudents.map((s) => (
                    <tr key={s._id} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-stone-900 dark:text-stone-100">{s.fullName}</td>
                      <td className="px-5 py-3.5 font-ibm-mono text-stone-700 dark:text-stone-300 text-xs">
                        {s.rollNumber || <span className="text-stone-400 dark:text-stone-500">—</span>}
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-stone-600 dark:text-stone-400 text-xs">{s.email}</td>
                      <td className="px-5 py-3.5">
                        <span className="badge-pending text-[11px] font-ibm-mono">
                          Pending Submission
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Code Review Modal */}
      {selectedSubmissionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-4xl w-full relative animate-slide-up max-h-[92vh] flex flex-col p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                  <FileCode2 size={18} className="text-amber-700 dark:text-amber-400" />
                  Student Code Review
                </h3>
                {submissionDetails && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 font-ibm-mono">
                    <strong className="text-stone-800 dark:text-stone-200">{submissionDetails.studentId?.fullName}</strong> ({submissionDetails.studentId?.rollNumber || submissionDetails.studentId?.email}) •{' '}
                    <span className="uppercase">{submissionDetails.language}</span>
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedSubmissionId(null)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Content */}
            {reviewLoading ? (
              <div className="py-24 text-center text-stone-500 dark:text-stone-400">
                <div className="spinner w-8 h-8 mx-auto mb-2" />
                Loading student code...
              </div>
            ) : submissionDetails ? (
              <div className="flex-1 overflow-y-auto space-y-4 py-4">
                {/* Score & Evaluation Bar */}
                <div className="p-3 bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] rounded-xl flex items-center justify-between text-xs font-ibm-mono">
                  <div className="flex items-center gap-2">
                    <span className="text-stone-600 dark:text-stone-400 font-semibold">Evaluation Status:</span>
                    {getStatusBadge(submissionDetails.status)}
                  </div>
                  <div className="text-stone-800 dark:text-stone-200">
                    Tests Passed: <strong className="text-emerald-700 dark:text-emerald-400">{submissionDetails.evaluation?.passedTests || 0}</strong> /{' '}
                    {submissionDetails.evaluation?.totalTests || 0}
                  </div>
                  {submissionDetails.evaluation?.executionTimeMs && (
                    <div className="text-stone-500 dark:text-stone-400">
                      Runtime: {submissionDetails.evaluation.executionTimeMs}ms
                    </div>
                  )}
                </div>

                {/* Read-Only Monaco Editor for Student Code */}
                <div className="border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden h-72">
                  <Editor
                    height="100%"
                    language={submissionDetails.language || 'java'}
                    value={submissionDetails.sourceCode || ''}
                    theme={isDark ? 'vs-dark' : 'vs'}
                    options={{
                      readOnly: true,
                      fontSize: 13,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontFamily: "'IBM Plex Mono', 'JetBrains Mono', 'Fira Code', monospace",
                    }}
                  />
                </div>

                {/* Teacher Feedback Section */}
                <div className="space-y-2">
                  <label className="label flex items-center gap-1.5 text-stone-800 dark:text-stone-200 mb-0">
                    <MessageSquare size={14} className="text-amber-700 dark:text-amber-400" />
                    Instructor Feedback & Code Review Comments
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Provide constructive feedback on code structure, time complexity, readability, or edge cases..."
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="input text-xs leading-relaxed"
                  />
                </div>
              </div>
            ) : null}

            {/* Modal Footer */}
            <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedSubmissionId(null)}
                className="btn-secondary btn-sm"
                disabled={submittingReview}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitReview}
                className="btn-primary btn-sm"
                disabled={submittingReview || reviewLoading}
              >
                <Send size={13} className={submittingReview ? 'animate-spin' : ''} />
                {submittingReview ? 'Saving Feedback...' : 'Save Review Feedback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionDashboardPage;
