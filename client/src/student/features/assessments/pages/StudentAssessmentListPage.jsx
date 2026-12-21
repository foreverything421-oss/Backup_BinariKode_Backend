import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileCheck, Clock, Calendar, Shield, CheckCircle2,
  RefreshCw, Award, Play, Trophy, User, Maximize2
} from 'lucide-react';
import studentService from '@/student/services/studentService';
import AssessmentLeaderboardModal from '../components/AssessmentLeaderboardModal';
import toast from 'react-hot-toast';

const StudentAssessmentListPage = () => {
  const navigate = useNavigate();
  const [data, setData] = useState({ live: [], upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('live'); // live, upcoming, past
  const [registeringId, setRegisteringId] = useState(null);
  const [selectedLeaderboardTest, setSelectedLeaderboardTest] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const res = await studentService.getAssessments();
      setData(res.data.data || { live: [], upcoming: [], past: [] });
      // If no live tests but upcoming exist, default to upcoming tab
      if (res.data.data?.live?.length === 0 && res.data.data?.upcoming?.length > 0) {
        setActiveTab('upcoming');
      }
    } catch {
      toast.error('Failed to load assessments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const silentRefresh = async () => {
      try {
        const res = await studentService.getAssessments();
        if (cancelled) return;
        const next = res.data.data || { live: [], upcoming: [], past: [] };
        setData(next);
        setActiveTab((prev) => {
          if (prev === 'live' && next.live.length === 0 && next.upcoming.length > 0) return 'upcoming';
          if (prev === 'upcoming' && next.live.length > 0 && next.upcoming.length === 0) return 'live';
          return prev;
        });
      } catch {
        // Silent background refresh
      }
    };

    (async () => {
      try {
        const res = await studentService.getAssessments();
        if (cancelled) return;
        setData(res.data.data || { live: [], upcoming: [], past: [] });
        if (res.data.data?.live?.length === 0 && res.data.data?.upcoming?.length > 0) {
          setActiveTab('upcoming');
        }
      } catch {
        if (!cancelled) toast.error('Failed to load assessments.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    const onNotification = () => { void silentRefresh(); };
    const onVisible = () => { if (!document.hidden) void silentRefresh(); };
    window.addEventListener('binarikode:notifications-updated', onNotification);
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    const pollId = setInterval(() => {
      if (!document.hidden) void silentRefresh();
    }, 15000);

    return () => {
      cancelled = true;
      clearInterval(pollId);
      window.removeEventListener('binarikode:notifications-updated', onNotification);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const handleRegister = async (testId) => {
    setRegisteringId(testId);
    try {
      await studentService.registerAssessment(testId);
      toast.success('Registered successfully for the assessment!');
      fetchAssessments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register.');
    } finally {
      setRegisteringId(null);
    }
  };

  const currentList = data[activeTab] || [];

  return (
    <div className="space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 flex items-center gap-2.5 tracking-tight">
            <FileCheck className="text-amber-700 dark:text-amber-400" size={24} />
            Assessments & Tests
          </h2>
          <p className="text-stone-600 dark:text-stone-400 text-sm mt-1">
            Registered timed examinations with automated evaluation and strict fullscreen proctoring.
          </p>
        </div>
        <button
          onClick={fetchAssessments}
          className="btn-secondary btn-sm self-start sm:self-auto flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-1">
        {[
          { key: 'live', label: 'Live Now', count: data.live?.length || 0 },
          { key: 'upcoming', label: 'Upcoming', count: data.upcoming?.length || 0 },
          { key: 'past', label: 'Completed / Past', count: data.past?.length || 0 },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-xs font-ibm-mono font-medium border-b-2 transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === tab.key
                ? 'border-amber-700 dark:border-amber-500 text-amber-800 dark:text-amber-400 font-bold'
                : 'border-transparent text-stone-500 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                activeTab === tab.key
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* List Content */}
      {loading ? (
        <div className="py-24 text-center text-stone-500 dark:text-stone-400">
          <div className="spinner w-8 h-8 mx-auto mb-2" />
          Loading assessments...
        </div>
      ) : currentList.length === 0 ? (
        <div className="card text-center py-16">
          <FileCheck size={40} className="mx-auto mb-3 text-stone-400 dark:text-stone-600" />
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
            No {activeTab} assessments
          </h3>
          <p className="text-stone-500 dark:text-stone-400 text-xs mt-1 font-ibm-mono">
            {activeTab === 'live'
              ? 'There are currently no active assessments open right now. Check "Upcoming" to register.'
              : activeTab === 'upcoming'
              ? 'No upcoming scheduled tests at the moment.'
              : 'You have not completed any assessments yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentList.map((test) => {
            const activeRound = Array.isArray(test.rounds) && test.rounds.length > 0
              ? test.rounds.find((r) => r.status === 'active' && r.isQualified && (!r.sessionStatus || r.sessionStatus === 'in_progress'))
              : null;
            const notExpired = !test.sessionExpiresAt || new Date(test.sessionExpiresAt).getTime() > nowMs;
            const hasStarted = notExpired && (activeRound ? activeRound.sessionStatus === 'in_progress' : test.sessionStatus === 'in_progress');
            const isCompleted =
              test.sessionStatus && test.sessionStatus !== 'in_progress';

            return (
              <div
                key={test._id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(`/student/tests/${test._id}/lobby`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/student/tests/${test._id}/lobby`);
                  }
                }}
                className="card flex flex-col justify-between hover:border-amber-500/70 dark:hover:border-amber-600/70 hover:shadow-md transition-all p-5 cursor-pointer text-left"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    {activeTab === 'live' ? (
                      <span className="badge-running flex items-center gap-1.5 font-bold">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        OPEN NOW
                      </span>
                    ) : activeTab === 'upcoming' ? (
                      <span className="badge-medium flex items-center gap-1 font-ibm-mono">
                        <Clock size={12} /> UPCOMING
                      </span>
                    ) : (
                      <span className="badge-pending font-ibm-mono">
                        {test.sessionStatus?.toUpperCase() || 'COMPLETED'}
                      </span>
                    )}

                    <span className="text-xs font-ibm-mono text-stone-500 flex items-center gap-1">
                      <Clock size={13} /> {test.durationMinutes} mins
                    </span>
                  </div>
                  {test.startMode === 'manual' && !test.manualStartedAt && (
                    <div className="mb-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-ibm-mono font-semibold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20">
                      <Clock size={11} /> Waiting for instructor to start
                    </div>
                  )}

                  <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 line-clamp-1">
                    {test.title}
                  </h3>
                  <div className="flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400 font-ibm-mono mt-1">
                    <User size={12} className="text-amber-600 dark:text-amber-500 flex-shrink-0" />
                    <span>Created by:</span>
                    <span className="text-stone-800 dark:text-stone-200 font-semibold truncate">
                      {test.teacherName || test.creatorName || 'Faculty'}
                    </span>
                  </div>
                  {test.description && (
                    <div className="mt-1">
                      <p className="text-xs text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
                        {test.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-ibm-mono text-amber-700 dark:text-amber-400 mt-1 hover:underline">
                        <Maximize2 size={10} /> Click to expand full description &amp; details
                      </span>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="mt-4 pt-3 border-t border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs font-ibm-mono">
                    <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <User size={13} className="text-stone-400" /> Instructor:
                      </span>
                      <span className="text-stone-900 dark:text-stone-200 font-medium truncate max-w-[150px]" title={test.teacherName || test.creatorName || 'Faculty'}>
                        {test.teacherName || test.creatorName || 'Faculty'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-stone-400" /> Start:
                      </span>
                      <span className="text-stone-900 dark:text-stone-200">
                        {new Date(test.startTime).toLocaleString([], {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <Award size={13} className="text-stone-400" /> Structure:
                      </span>
                      <span className="text-stone-900 dark:text-stone-200">
                        {test.rounds?.length ? `${test.rounds.length} Rounds • ` : ''}
                        {test.questionCount} Questions • {test.totalPoints} pts
                      </span>
                    </div>

                    {Array.isArray(test.rounds) && test.rounds.length > 0 && (
                      <div className="pt-1.5 space-y-1">
                        {test.rounds.map((r) => (
                          <div
                            key={r.roundNumber}
                            className="flex items-center justify-between px-2 py-1 rounded bg-stone-50 dark:bg-stone-900/50 border border-[#e0dbce]/70 dark:border-[#292524] text-[11px]"
                          >
                            <span className="truncate font-semibold text-stone-800 dark:text-stone-200">
                              R{r.roundNumber}: {r.title}
                            </span>
                            <span className="text-stone-500 shrink-0 ml-2">
                              {r.questionCount} Qs • {r.durationMinutes}m
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-stone-600 dark:text-stone-400">
                      <span className="flex items-center gap-1.5">
                        <Shield size={13} className="text-amber-600" /> Policy:
                      </span>
                      <span className="text-amber-800 dark:text-amber-400 font-semibold">
                        {test.proctoringConfig?.maxWarnings ?? 2} Warnings Max
                      </span>
                    </div>

                    {isCompleted && test.finalScore !== null && (
                      <div className="flex items-center justify-between bg-amber-50 dark:bg-amber-950/30 p-2 rounded-lg border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-300 font-bold">
                        <span>Your Final Score:</span>
                        <span>
                          {test.finalScore} / {test.maxScore} pts
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-[#e0dbce] dark:border-[#292524] mt-4 flex items-center gap-2 justify-between">
                  {/* Leaderboard Action button for all past and live tests */}
                  {(activeTab === 'live' || activeTab === 'past' || isCompleted) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLeaderboardTest(test);
                      }}
                      className="btn-secondary btn-sm flex items-center justify-center gap-1.5 font-bold cursor-pointer"
                      title="View Assessment Leaderboard"
                    >
                      <Trophy size={14} className="text-amber-500" />
                      <span className="hidden sm:inline">Leaderboard</span>
                    </button>
                  )}

                  <div className="flex-1 flex justify-end" onClick={(e) => e.stopPropagation()}>
                    {activeTab === 'live' ? (
                      hasStarted ? (
                        <Link
                          to={`/student/tests/${test._id}/take${activeRound ? `?roundNumber=${activeRound.roundNumber}` : ''}`}
                          className="btn-primary btn-sm w-full flex items-center justify-center gap-1.5 font-bold"
                        >
                          <Play size={14} /> Resume Assessment
                        </Link>
                      ) : (
                        <Link
                          to={`/student/tests/${test._id}/lobby`}
                          className="btn-primary btn-sm w-full flex items-center justify-center gap-1.5 font-bold"
                        >
                          <Play size={14} /> Start Assessment
                        </Link>
                      )
                    ) : activeTab === 'upcoming' ? (
                      test.isRegistered ? (
                        <Link
                          to={`/student/tests/${test._id}/lobby`}
                          className="text-xs font-ibm-mono font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                        >
                          <CheckCircle2 size={15} /> Registered • View Lobby
                        </Link>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRegister(test._id);
                          }}
                          disabled={registeringId === test._id}
                          className="btn-primary btn-sm w-full cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {registeringId === test._id ? 'Registering...' : 'Register for Test'}
                        </button>
                      )
                    ) : (
                      <span className="text-xs font-ibm-mono text-stone-500">
                        Assessment Concluded
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Leaderboard Modal */}
      <AssessmentLeaderboardModal
        isOpen={Boolean(selectedLeaderboardTest)}
        onClose={() => setSelectedLeaderboardTest(null)}
        assessmentId={selectedLeaderboardTest?._id}
        assessmentTitle={selectedLeaderboardTest?.title}
      />
    </div>
  );
};

export default StudentAssessmentListPage;
