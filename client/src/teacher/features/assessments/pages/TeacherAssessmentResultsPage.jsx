import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  FileCheck, ArrowLeft, ShieldAlert,
  CheckCircle2, Clock, AlertTriangle, Eye, X, RefreshCw, Trophy,
  GraduationCap, Building2, RotateCcw, Search
} from 'lucide-react';
import teacherService from '@/teacher/services/teacherService';
import { useAuth } from '@/auth/hooks/useAuth';
import toast from 'react-hot-toast';

const TeacherAssessmentResultsPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const backLink = location.pathname.startsWith('/admin') ? '/admin/assessments' : '/teacher/tests';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewMode, setViewMode] = useState('submissions'); // 'submissions' | 'leaderboard'
  const [selectedRound, setSelectedRound] = useState('all'); // 'all' | number
  const [releasingResults, setReleasingResults] = useState(false);
  const [unterminatingId, setUnterminatingId] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Live silent auto-refresh every 5s while viewing Results & Proctor Audit
  useEffect(() => {
    let cancelled = false;
    const poll = async () => {
      if (document.hidden || selectedStudent) return;
      try {
        const res = await teacherService.getAssessmentResults(id);
        if (!cancelled && res.data?.data) setData(res.data.data);
      } catch {
        // silent background poll
      }
    };
    const timer = setInterval(poll, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [id, selectedStudent]);

  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const res = await teacherService.getAssessmentResults(id);
      setData(res.data.data);
    } catch {
      toast.error('Failed to load assessment results.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await teacherService.getAssessmentResults(id);
        if (!cancelled) setData(res.data.data);
      } catch {
        if (!cancelled) toast.error('Failed to load assessment results.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 dark:text-stone-400 font-ibm-sans">
        <div className="spinner w-8 h-8 mx-auto mb-2" />
        Loading assessment results & proctoring audit log...
      </div>
    );
  }

  if (!data || !data.assessment) {
    return (
      <div className="card text-center py-16 font-ibm-sans">
        <h3 className="font-bold text-base">Assessment not found</h3>
        <Link to={backLink} className="btn-primary btn-sm mt-4 inline-flex">
          Back to Assessments
        </Link>
      </div>
    );
  }

  const { assessment, results = [] } = data;
  const getStatusBadge = (status) => {
    switch (status) {
      case 'terminated_proctor':
        return (
          <span className="badge-hard inline-flex items-center gap-1 font-ibm-mono font-bold">
            <ShieldAlert size={12} /> Auto-Submitted (3 Strikes)
          </span>
        );
      case 'timed_out':
        return (
          <span className="badge-medium inline-flex items-center gap-1 font-ibm-mono">
            <Clock size={12} /> Timed Out
          </span>
        );
      default:
        return (
          <span className="badge-accepted inline-flex items-center gap-1 font-ibm-mono font-bold">
            <CheckCircle2 size={12} /> Normal Submission
          </span>
        );
    }
  };

  const formatDuration = (seconds) => {
    if (seconds === undefined || seconds === null || seconds <= 0) return '0s';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const isHod = user?.role === 'hod';
  const isOrgAdmin = ['college_admin', 'admin', 'super_admin'].includes(user?.role);
  const isCreatingTeacher =
    user?.role === 'teacher' &&
    String(assessment.teacherId?._id || assessment.teacherId) === String(user?._id);
  const canUnterminateRole = isHod || isOrgAdmin || isCreatingTeacher;
  const isDuringExam =
    Boolean(assessment.startTime && assessment.endTime) &&
    nowMs >= new Date(assessment.startTime).getTime() &&
    nowMs <= new Date(assessment.endTime).getTime();

  const handleUnterminate = async (sessionId, studentName) => {
    setUnterminatingId(sessionId);
    try {
      const res = await teacherService.unterminateSession(id, sessionId);
      toast.success(res.data?.message || `${studentName || 'Student'} can now resume the exam.`);
      await fetchResults();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to un-terminate student session.');
    } finally {
      setUnterminatingId(null);
    }
  };

  const handleReleaseResults = async () => {
    setReleasingResults(true);
    try {
      await teacherService.updateAssessment(id, { resultsVisibility: 'immediate' });
      toast.success('Results released! Students can now view their scores.');
      await fetchResults();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to release results.');
    } finally {
      setReleasingResults(false);
    }
  };

  const hasRounds = Array.isArray(assessment.rounds) && assessment.rounds.length > 1;
  const roundFilteredResults = hasRounds && selectedRound !== 'all'
    ? results.filter((r) => (r.roundNumber || 1) === Number(selectedRound))
    : results;

  const totalSubmissions = roundFilteredResults.length;
  const terminatedCount = roundFilteredResults.filter((r) => r.status === 'terminated_proctor').length;
  const avgScore =
    totalSubmissions > 0
      ? Math.round(roundFilteredResults.reduce((sum, r) => sum + (r.totalScore || 0), 0) / totalSubmissions)
      : 0;

  // Sort leaderboard list (evaluated/finished sessions only): totalScore DESC, timeTakenSeconds ASC, submittedAt ASC
  const leaderboardList = roundFilteredResults
    .filter((r) => r.status !== 'in_progress')
    .sort((a, b) => {
      if ((b.totalScore || 0) !== (a.totalScore || 0)) {
        return (b.totalScore || 0) - (a.totalScore || 0);
      }
      if ((a.timeTakenSeconds || 0) !== (b.timeTakenSeconds || 0)) {
        return (a.timeTakenSeconds || 0) - (b.timeTakenSeconds || 0);
      }
      return new Date(a.submittedAt || a.expiresAt || 0).getTime() - new Date(b.submittedAt || b.expiresAt || 0).getTime();
    });

  const top1 = leaderboardList[0];
  const top2 = leaderboardList[1];
  const top3 = leaderboardList[2];

  const activeSearch = (searchQuery || searchInput).trim().toLowerCase();
  const matchesStudentSearch = (r) => {
    if (!activeSearch) return true;
    const name = (r.student?.fullName || '').toLowerCase();
    const email = (r.student?.email || '').toLowerCase();
    const roll = (r.student?.rollNumber || '').toLowerCase();
    return name.includes(activeSearch) || email.includes(activeSearch) || roll.includes(activeSearch);
  };

  const filteredResults = roundFilteredResults.filter(matchesStudentSearch);
  const filteredLeaderboard = leaderboardList
    .map((entry, idx) => ({ ...entry, displayRank: idx + 1 }))
    .filter(matchesStudentSearch);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(searchInput.trim());
  };

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to={backLink}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <FileCheck className="text-amber-700 dark:text-amber-400" size={22} />
              {assessment.title} — Results & Proctor Audit
            </h2>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">
              <span>
                Window: {new Date(assessment.startTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} — {new Date(assessment.endTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} • Duration: {assessment.durationMinutes} mins
              </span>
              {assessment.teacherId && (
                <span className="flex items-center gap-1 text-stone-700 dark:text-stone-300">
                  <GraduationCap size={13} className="text-amber-600 dark:text-amber-400" />
                  Conducted by: <strong>{assessment.teacherId.fullName || assessment.teacherId.email}</strong>
                </span>
              )}
              {assessment.departmentId && (
                <span className="flex items-center gap-1 text-stone-600 dark:text-stone-400">
                  <Building2 size={12} />
                  {assessment.departmentId.name || assessment.departmentId.code}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {assessment.resultsVisibility === 'manual' ? (
            <button
              type="button"
              disabled={releasingResults}
              onClick={handleReleaseResults}
              className="btn-primary btn-sm flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 size={14} />
              {releasingResults ? 'Releasing...' : 'Release Results Now'}
            </button>
          ) : assessment.resultsVisibility === 'immediate' ? (
            <span className="px-2.5 py-1 rounded-lg text-[11px] font-ibm-mono font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
              Results Public
            </span>
          ) : null}
          <button
            onClick={fetchResults}
            className="btn-secondary btn-sm flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>
      </div>

      {Array.isArray(assessment.rounds) && assessment.rounds.length > 1 && (
        <div className="card p-4 space-y-3 border-l-4 border-l-amber-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-stone-900 dark:text-stone-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                Round Progression
              </p>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Advance top-scoring students from the previous round to unlock the next round.
              </p>
            </div>
            <span className="text-[11px] font-ibm-mono font-semibold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
              {assessment.rounds.filter((r) => {
                if (r.status === 'completed') return true;
                if (r.status !== 'active') return false;
                const ended = assessment.endTime && nowMs > new Date(assessment.endTime).getTime();
                const laterStarted = assessment.rounds.some((other) => other.roundNumber > r.roundNumber && other.status !== 'pending');
                return Boolean(ended || laterStarted);
              }).length} / {assessment.rounds.length} Completed
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {assessment.rounds.map((r) => {
              const roundCount = results.filter((item) => (item.roundNumber || 1) === r.roundNumber).length;
              const ended = Boolean(assessment.endTime && nowMs > new Date(assessment.endTime).getTime());
              const laterStarted = assessment.rounds.some((other) => other.roundNumber > r.roundNumber && other.status !== 'pending');
              const displayStatus = r.status === 'active' && (ended || laterStarted) ? 'completed' : r.status;
              const isRoundActive = displayStatus === 'active';
              const isRoundCompleted = displayStatus === 'completed';
              const cardTheme = isRoundActive
                ? 'border-amber-500/60 bg-amber-500/10 ring-1 ring-amber-500/20'
                : isRoundCompleted
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-[#e0dbce] dark:border-[#292524] bg-stone-50/50 dark:bg-stone-900/40';
              const pillTheme = isRoundActive
                ? 'bg-amber-500 text-white'
                : isRoundCompleted
                ? 'bg-emerald-600 text-white'
                : 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400';
              const statusTheme = isRoundActive
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                : isRoundCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700';

              return (
                <div key={r.roundNumber} className={`rounded-xl border p-3.5 space-y-2.5 transition-all ${cardTheme}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-ibm-mono font-extrabold ${pillTheme}`}>
                        R{r.roundNumber}
                      </span>
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                        {r.title}
                      </span>
                    </div>
                    <span className={`text-[10px] font-ibm-mono font-bold uppercase px-2 py-0.5 rounded-full border ${statusTheme}`}>
                      {displayStatus}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-ibm-mono text-stone-500 dark:text-stone-400">
                    <span>{r.durationMinutes || 60}m</span>
                    <span>•</span>
                    <span>{roundCount} submission{roundCount === 1 ? '' : 's'}</span>
                    {r.roundNumber > 1 && (
                      <>
                        <span>•</span>
                        <span className="text-sky-700 dark:text-sky-400 font-semibold">Top {r.qualifyFromPrevious || 10} qualify</span>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-stone-200/70 dark:border-stone-800/70">
                    {r.roundNumber > 1 && r.status !== 'active' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            const res = await teacherService.advanceRound(id, r.roundNumber, {});
                            toast.success(`Round ${r.roundNumber} opened for ${res.data?.data?.qualifiedCount ?? 0} qualified students.`);
                            await fetchResults();
                          } catch (err) {
                            toast.error(err.response?.data?.message || 'Failed to advance round.');
                          }
                        }}
                        className="btn-primary btn-sm text-[11px] py-1 px-2.5 cursor-pointer"
                      >
                        Open (Top {r.qualifyFromPrevious || 10})
                      </button>
                    )}
                    {r.status === 'active' && r.startMode === 'manual' && !r.manualStartedAt && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await teacherService.advanceRound(id, r.roundNumber, { startNow: true });
                            toast.success(`Round ${r.roundNumber} started!`);
                            await fetchResults();
                          } catch (err) {
                            toast.error(err.response?.data?.message || 'Failed to start round.');
                          }
                        }}
                        className="btn-primary btn-sm text-[11px] py-1 px-2.5 cursor-pointer"
                      >
                        Start Round Now
                      </button>
                    )}
                    {r.resultsReleased ? (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-ibm-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
                        ✓ Public
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await teacherService.advanceRound(id, r.roundNumber, { releaseResults: true });
                            toast.success(`Round ${r.roundNumber} results released!`);
                            await fetchResults();
                          } catch (err) {
                            toast.error(err.response?.data?.message || 'Failed to release round results.');
                          }
                        }}
                        className="btn-secondary btn-sm text-[11px] py-1 px-2.5 cursor-pointer"
                      >
                        Release Results
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {hasRounds && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-ibm-mono text-stone-500 uppercase">Filter Round:</span>
          <button
            type="button"
            onClick={() => setSelectedRound('all')}
            className={`${selectedRound === 'all' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} cursor-pointer`}
          >
            All Rounds ({results.length})
          </button>
          {assessment.rounds.map((r) => {
            const count = results.filter((item) => (item.roundNumber || 1) === r.roundNumber).length;
            return (
              <button
                key={r.roundNumber}
                type="button"
                onClick={() => setSelectedRound(r.roundNumber)}
                className={`${selectedRound === r.roundNumber ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} cursor-pointer`}
              >
                Round {r.roundNumber}: {r.title} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="stat-card border-l-4 border-l-sky-500">
          <span className="stat-label">Submissions</span>
          <div className="stat-value text-sky-700 dark:text-sky-400">{totalSubmissions}</div>
          <p className="text-xs text-stone-500 font-ibm-mono">Enrolled test participants</p>
        </div>

        <div className="stat-card border-l-4 border-l-amber-500">
          <span className="stat-label">Average Score</span>
          <div className="stat-value text-amber-700 dark:text-amber-400">{avgScore} pts</div>
          <p className="text-xs text-stone-500 font-ibm-mono">Class average performance</p>
        </div>

        <div className="stat-card border-l-4 border-l-rose-500">
          <span className="stat-label">Proctoring Terminations</span>
          <div className="stat-value text-rose-700 dark:text-rose-400">{terminatedCount}</div>
          <p className="text-xs text-stone-500 font-ibm-mono">Exceeded 2 warning limit</p>
        </div>

        <div className="stat-card border-l-4 border-l-emerald-500">
          <span className="stat-label">Question Pool</span>
          <div className="stat-value text-emerald-700 dark:text-emerald-400">{assessment.sections?.reduce((sum, section) => sum + section.questions.length, 0) || assessment.questions?.length || 0}</div>
          <p className="text-xs text-stone-500 font-ibm-mono">Challenges in assessment</p>
        </div>
      </div>

      {/* View Switcher Tabs & Student Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#e0dbce] dark:border-[#292524] pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('submissions')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-ibm-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'submissions'
                ? 'bg-amber-700 dark:bg-amber-600 text-white font-bold shadow-2xs'
                : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <FileCheck size={14} /> Submissions Audit ({results.length})
          </button>
          <button
            onClick={() => setViewMode('leaderboard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-ibm-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === 'leaderboard'
                ? 'bg-amber-700 dark:bg-amber-600 text-white font-bold shadow-2xs'
                : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <Trophy size={14} className={viewMode === 'leaderboard' ? 'text-white' : 'text-amber-500'} />
            Class Leaderboard Standings
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (!e.target.value) setSearchQuery('');
              }}
              placeholder="Search name, roll no, or email..."
              className="w-full pl-8 pr-7 py-1.5 text-xs rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-600 font-ibm-mono"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                aria-label="Clear student search"
              >
                <X size={13} />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="btn-secondary btn-sm py-1.5 px-3 text-xs font-ibm-mono flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Search size={13} /> Search
          </button>
        </form>
      </div>

      {viewMode === 'leaderboard' ? (
        <div className="space-y-6">
          {/* Top 3 Podium */}
          {leaderboardList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 pb-2">
              {/* 2nd Place */}
              {top2 ? (
                <div className="card p-4 text-center order-2 sm:order-1 bg-gradient-to-t from-slate-100 dark:from-slate-900/60 to-transparent border-slate-300 dark:border-slate-800 space-y-2">
                  <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-400">
                    🥈 2
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                      {top2.student?.fullName}
                    </p>
                    <span className="text-[10px] text-stone-500 font-ibm-mono">
                      Roll No: {top2.student?.rollNumber || '—'}
                    </span>
                  </div>
                  <div className="pt-1 border-t border-slate-200 dark:border-slate-800 flex justify-around text-xs font-ibm-mono">
                    <span className="font-bold text-stone-800 dark:text-stone-200">
                      {top2.totalScore} pts
                    </span>
                    <span className="text-stone-500 text-[11px]">
                      {formatDuration(top2.timeTakenSeconds)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="hidden sm:block order-1" />
              )}

              {/* 1st Place */}
              {top1 && (
                <div className="card p-5 text-center order-1 sm:order-2 bg-gradient-to-t from-amber-100/70 dark:from-amber-950/40 to-transparent border-2 border-amber-500/80 shadow-md space-y-2 transform sm:-translate-y-2">
                  <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-amber-400 text-white font-extrabold shadow-md border-2 border-amber-300">
                    👑 1
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-stone-900 dark:text-stone-100 truncate">
                      {top1.student?.fullName}
                    </p>
                    <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 font-ibm-mono">
                      Class Rank 1 • Roll No: {top1.student?.rollNumber || '—'}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-amber-200 dark:border-amber-900/60 flex justify-around text-xs font-ibm-mono">
                    <span className="font-extrabold text-amber-800 dark:text-amber-300 text-sm">
                      {top1.totalScore} / {top1.maxScore} pts
                    </span>
                    <span className="text-stone-600 dark:text-stone-400 text-[11px] flex items-center gap-0.5">
                      <Clock size={11} /> {formatDuration(top1.timeTakenSeconds)}
                    </span>
                  </div>
                </div>
              )}

              {/* 3rd Place */}
              {top3 ? (
                <div className="card p-4 text-center order-3 bg-gradient-to-t from-amber-50/50 dark:from-amber-950/20 to-transparent border-amber-700/40 dark:border-amber-900/40 space-y-2">
                  <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 font-bold border border-amber-700/60">
                    🥉 3
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                      {top3.student?.fullName}
                    </p>
                    <span className="text-[10px] text-stone-500 font-ibm-mono">
                      Roll No: {top3.student?.rollNumber || '—'}
                    </span>
                  </div>
                  <div className="pt-1 border-t border-stone-200 dark:border-stone-800 flex justify-around text-xs font-ibm-mono">
                    <span className="font-bold text-stone-800 dark:text-stone-200">
                      {top3.totalScore} pts
                    </span>
                    <span className="text-stone-500 text-[11px]">
                      {formatDuration(top3.timeTakenSeconds)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="hidden sm:block order-3" />
              )}
            </div>
          )}

          {/* Ranked Table */}
          <div className="card p-0 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm font-ibm-sans">
                <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
                  <tr>
                    <th className="px-4 py-3.5 w-16 text-center">Rank</th>
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-5 py-3.5">Score</th>
                    <th className="px-5 py-3.5">Time Taken</th>
                    <th className="px-5 py-3.5">Strikes</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
                  {filteredLeaderboard.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                        {activeSearch
                          ? 'No matching students found in leaderboard.'
                          : 'No submissions recorded yet for this assessment.'}
                      </td>
                    </tr>
                  ) : (
                    filteredLeaderboard.map((r) => (
                      <tr key={r.sessionId} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                        <td className="px-4 py-3.5 text-center font-ibm-mono font-bold">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs ${
                              r.displayRank === 1
                                ? 'bg-amber-400 text-white'
                                : r.displayRank === 2
                                ? 'bg-slate-300 dark:bg-slate-700 text-stone-800 dark:text-stone-200'
                                : r.displayRank === 3
                                ? 'bg-amber-700 text-white'
                                : 'text-stone-500'
                            }`}
                          >
                            {r.displayRank}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-stone-900 dark:text-stone-100">
                          {r.student?.fullName || 'Unknown Student'}
                          <span className="block text-[11px] font-ibm-mono text-stone-400 font-normal">
                            Roll No: {r.student?.rollNumber || '—'} • {r.student?.email}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-ibm-mono text-sm font-bold text-amber-700 dark:text-amber-400">
                          {r.totalScore} / {r.maxScore} pts
                        </td>
                        <td className="px-5 py-3.5 font-ibm-mono text-xs text-stone-600 dark:text-stone-300">
                          <div>{formatDuration(r.timeTakenSeconds)}</div>
                          {r.submittedAt && (
                            <div className="text-[10px] text-stone-400">
                              at {new Date(r.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-3.5 font-ibm-mono text-xs">
                          {r.warningCount > 0 ? (
                            <span className={`inline-flex items-center gap-1 font-bold ${
                              r.warningCount > 2 ? 'text-rose-700 dark:text-rose-400' : 'text-amber-800 dark:text-amber-400'
                            }`}>
                              <AlertTriangle size={13} />
                              {r.warningCount} strikes
                            </span>
                          ) : (
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">0 Clean</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          {getStatusBadge(r.status, r.terminationReason)}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => setSelectedStudent(r)}
                            className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs cursor-pointer"
                          >
                            <Eye size={13} /> Inspect Code
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Standard Submissions Audit Table */
        <div className="card p-0 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm font-ibm-sans">
              <thead className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-xs uppercase text-stone-600 dark:text-stone-300 font-semibold font-ibm-mono">
                <tr>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Roll Number</th>
                  <th className="px-5 py-3.5">Score</th>
                  <th className="px-5 py-3.5">Submission Status</th>
                  <th className="px-5 py-3.5">Proctor Warnings</th>
                  <th className="px-5 py-3.5">Submitted At</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e0dbce]/60 dark:divide-[#292524]/60">
                {filteredResults.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-stone-400 dark:text-stone-500 font-ibm-mono text-xs">
                      {activeSearch
                        ? 'No matching students found.'
                        : 'No submissions recorded yet for this assessment.'}
                    </td>
                  </tr>
                ) : (
                  filteredResults.map((r) => (
                    <tr key={r.sessionId} className="hover:bg-stone-50/70 dark:hover:bg-[#1c1917]/50 transition-colors">
                      <td className="px-5 py-3.5 font-semibold text-stone-900 dark:text-stone-100">
                        {r.student?.fullName || 'Unknown Student'}
                        <span className="block text-[11px] font-ibm-mono text-stone-400 font-normal">
                          {r.student?.email}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-xs text-stone-700 dark:text-stone-300">
                        {r.student?.rollNumber || '—'}
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-sm font-bold text-amber-700 dark:text-amber-400">
                        {r.totalScore} / {r.maxScore}
                      </td>
                      <td className="px-5 py-3.5">
                        {getStatusBadge(r.status, r.terminationReason)}
                      </td>
                      <td className="px-5 py-3.5 font-ibm-mono text-xs">
                        {r.warningCount > 0 ? (
                          <span className={`inline-flex items-center gap-1 font-bold ${
                            r.warningCount > 2 ? 'text-rose-700 dark:text-rose-400' : 'text-amber-800 dark:text-amber-400'
                          }`}>
                            <AlertTriangle size={13} />
                            {r.warningCount} strikes
                          </span>
                        ) : (
                          <span className="text-emerald-700 dark:text-emerald-400 font-medium">0 strikes (Clean)</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-stone-500 dark:text-stone-400 font-ibm-mono">
                        {r.submittedAt ? new Date(r.submittedAt).toLocaleTimeString() : 'In Progress'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedStudent(r)}
                            className="btn-secondary btn-sm inline-flex items-center gap-1 text-xs cursor-pointer"
                          >
                            <Eye size={13} /> Inspect Audit
                          </button>
                          {canUnterminateRole && isDuringExam && (r.status === 'terminated_proctor' || (r.status === 'in_progress' && (r.warningCount || 0) > (assessment.proctoringConfig?.maxWarnings ?? 2))) && (
                            <button
                              type="button"
                              disabled={unterminatingId === r.sessionId}
                              onClick={() => handleUnterminate(r.sessionId, r.student?.fullName)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                              title="Remove termination and allow this student to continue the active exam"
                            >
                              <RotateCcw size={12} className={unterminatingId === r.sessionId ? 'animate-spin' : ''} />
                              <span>{unterminatingId === r.sessionId ? 'Restoring...' : 'Un-terminate'}</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Student Audit Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-3xl w-full relative animate-slide-up max-h-[90vh] flex flex-col p-6 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-3">
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
                  <ShieldAlert size={18} className="text-amber-700 dark:text-amber-400" />
                  Proctoring Audit & Code Review: {selectedStudent.student?.fullName}
                </h3>
                <p className="text-xs text-stone-500 font-ibm-mono mt-0.5">
                  Roll No: {selectedStudent.student?.rollNumber || 'N/A'} • Score: {selectedStudent.totalScore}/{selectedStudent.maxScore} pts
                </p>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer p-1"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-5 my-4 pr-1">
              {/* Proctoring Timeline */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 font-ibm-mono mb-2">
                  Violation Event Timeline ({selectedStudent.violations.length} logged)
                </h4>
                {selectedStudent.violations.length === 0 ? (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-lg text-xs text-emerald-800 dark:text-emerald-300 font-ibm-mono">
                    ✓ Perfect session. Zero tab switches or fullscreen exits were detected.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedStudent.violations.map((v, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-lg border text-xs font-ibm-mono flex items-center justify-between ${
                          v.strikeNumber > 2
                            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-300'
                            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold px-1.5 py-0.5 rounded bg-white/70 dark:bg-black/30 border border-current">
                            Strike {v.strikeNumber}
                          </span>
                          <span className="capitalize font-semibold">
                            {v.type?.replace(/_/g, ' ')}
                          </span>
                          {v.strikeNumber > 2 && (
                            <span className="text-[10px] uppercase font-bold text-red-700 dark:text-red-400">
                              (Triggered Auto-Submit)
                            </span>
                          )}
                        </div>
                        <span className="text-stone-500 dark:text-stone-400">
                          {new Date(v.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Code Submissions / Drafts Review */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 font-ibm-mono mb-2">
                  Answers & Evaluation Results
                </h4>
                <div className="space-y-3">
                  {selectedStudent.sectionResults?.map((section) => <div key={section.sectionId} className="flex justify-between rounded-lg p-3 bg-amber-500/10">
                    <strong>{section.title}</strong><span>{section.score} / {section.maxScore} marks</span>
                  </div>)}
                  {selectedStudent.mcqResults?.map((result, index) => <div key={result.questionId} className="border border-stone-400/30 rounded-lg p-3">
                    <span>MCQ {index + 1}</span><span className="float-right">{result.score} / {result.maxScore} marks</span>
                  </div>)}
                  {selectedStudent.submissions?.map((sub, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#e0dbce] dark:border-[#292524] overflow-hidden"
                    >
                      <div className="bg-[#f6f4ee] dark:bg-[#1c1917] px-4 py-2 border-b border-[#e0dbce] dark:border-[#292524] flex items-center justify-between text-xs font-ibm-mono">
                        <span className="font-bold text-stone-900 dark:text-stone-100">
                          Challenge {i + 1}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="text-stone-500 uppercase">{sub.language}</span>
                          <span className="text-amber-700 dark:text-amber-400 font-bold">
                            Score: {sub.score} pts ({sub.passedTests}/{sub.totalTests} tests)
                          </span>
                        </div>
                      </div>
                      <pre className="p-3 text-xs font-ibm-mono bg-white dark:bg-[#141210] overflow-x-auto text-stone-800 dark:text-stone-200 max-h-56">
                        {sub.sourceCode || '// No code written'}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] flex justify-end">
              <button
                onClick={() => setSelectedStudent(null)}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherAssessmentResultsPage;
