import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  FileCheck, ArrowLeft, Shield, Clock, Calendar,
  Award, CheckCircle2, Maximize2, AlertCircle, Trophy, User, Play
} from 'lucide-react';
import studentService from '@/student/services/studentService';
import AssessmentLeaderboardModal from '../components/AssessmentLeaderboardModal';
import toast from 'react-hot-toast';

const formatStartCountdown = (msRemaining) => {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (days > 0) {
    return `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  }
  return `${pad(hours)}:${pad(mins)}:${pad(secs)}`;
};

const StudentAssessmentLobbyPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [agreed, setAgreed] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await studentService.getAssessments();
        const allTests = [
          ...(res.data.data?.live || []),
          ...(res.data.data?.upcoming || []),
          ...(res.data.data?.past || []),
        ];
        const found = allTests.find((t) => t._id === id);
        if (found) {
          setAssessment(found);
        } else {
          toast.error('Assessment not found or not currently active.');
        }
      } catch {
        toast.error('Failed to load assessment details.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const startMs = assessment?.startTime ? new Date(assessment.startTime).getTime() : 0;
  const endMs = assessment?.endTime ? new Date(assessment.endTime).getTime() : 0;
  const activeRound = Array.isArray(assessment?.rounds) && assessment.rounds.length > 0
    ? assessment.rounds.find((r) => r.status === 'active' && r.isQualified && (!r.sessionStatus || r.sessionStatus === 'in_progress')) ||
      assessment.rounds.find((r) => r.status === 'active') ||
      assessment.rounds[0]
    : null;
  const waitingRoundManualStart = Boolean(activeRound && activeRound.startMode === 'manual' && !activeRound.manualStartedAt);
  const roundStartMs = activeRound?.startTime ? new Date(activeRound.startTime).getTime() : 0;
  const waitingRoundScheduled = Boolean(activeRound && (activeRound.startMode || 'auto') === 'auto' && roundStartMs > nowMs);
  const waitingManualStart = Boolean((assessment?.startMode === 'manual' && !assessment?.manualStartedAt) || waitingRoundManualStart);
  const effectiveStartMs = Math.max(startMs, roundStartMs);
  const isRoundBlocked = Boolean(activeRound && (!activeRound.isQualified || activeRound.status === 'pending'));
  const isUpcoming = Boolean(assessment && (waitingManualStart || waitingRoundScheduled || nowMs < effectiveStartMs));
  const isEnded = Boolean(assessment && nowMs > endMs);

  const hasAssessment = Boolean(assessment);
  const hasPendingRounds = Array.isArray(assessment?.rounds) && assessment.rounds.some((r) => r.status === 'pending');

  // Auto-refresh lobby every 2s while waiting for instructor/round (5s otherwise) and immediately on notifications/focus
  useEffect(() => {
    if (!hasAssessment || (isEnded && !hasPendingRounds)) return undefined;
    let cancelled = false;
    const intervalMs = (waitingManualStart || isRoundBlocked) ? 2000 : 5000;
    const poll = async () => {
      if (document.hidden) return;
      try {
        const res = await studentService.getAssessments();
        if (cancelled) return;
        const allTests = [
          ...(res.data.data?.live || []),
          ...(res.data.data?.upcoming || []),
          ...(res.data.data?.past || []),
        ];
        const found = allTests.find((t) => t._id === id);
        if (found) setAssessment(found);
      } catch {
        // silent background poll
      }
    };
    const onVisible = () => { if (!document.hidden) void poll(); };
    const timer = setInterval(poll, intervalMs);
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('binarikode:notifications-updated', poll);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('binarikode:notifications-updated', poll);
    };
  }, [id, hasAssessment, isEnded, hasPendingRounds, waitingManualStart, isRoundBlocked]);
  const isInProgress = activeRound
    ? activeRound.sessionStatus === 'in_progress'
    : assessment?.sessionStatus === 'in_progress';
  const isCompleted = activeRound
    ? Boolean(activeRound.sessionStatus && activeRound.sessionStatus !== 'in_progress') && !assessment.rounds.some((r) => r.status === 'active' && r.isQualified && !r.sessionStatus)
    : Boolean(assessment?.sessionStatus && assessment.sessionStatus !== 'in_progress');

  const handleRegister = async () => {
    if (!assessment) return;
    setRegistering(true);
    try {
      await studentService.registerAssessment(id);
      setAssessment((prev) => (prev ? { ...prev, isRegistered: true } : prev));
      toast.success('Registered successfully for the assessment!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register.');
    } finally {
      setRegistering(false);
    }
  };

  const handleStartExam = async () => {
    if (assessment?.startMode === 'manual' && !assessment?.manualStartedAt) {
      toast.error('Waiting for the instructor to start this assessment.');
      return;
    }
    if (Date.now() < startMs) {
      toast.error('Assessment has not started yet.');
      return;
    }
    if (!agreed) {
      toast.error('Please confirm that you have read and agreed to the proctoring rules.');
      return;
    }

    setLaunching(true);
    try {
      // 1. Request fullscreen mode
      if (!document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen();
        } catch (fullscreenErr) {
          console.warn('Fullscreen request blocked or dismissed:', fullscreenErr);
        }
      }

      // 2. Initialize session on backend
      const roundNum = activeRound?.roundNumber;
      await studentService.startAssessment(id, roundNum);

      // 3. Navigate into dedicated exam room
      navigate(`/student/tests/${id}/take${roundNum ? `?roundNumber=${roundNum}` : ''}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize exam workspace.');
      setLaunching(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-stone-500 font-ibm-sans">
        <div className="spinner w-8 h-8 mx-auto mb-2" />
        Preparing assessment environment...
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="card text-center py-16 max-w-lg mx-auto font-ibm-sans">
        <AlertCircle size={36} className="mx-auto text-stone-400 mb-2" />
        <h3 className="font-bold text-base">Assessment Unavailable</h3>
        <p className="text-xs text-stone-500 mt-1">
          This test is either not open yet or has already expired.
        </p>
        <Link to="/student/tests" className="btn-primary btn-sm mt-4 inline-flex">
          Back to Assessments
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in font-ibm-sans pb-12">
      {/* Header Back Link & Leaderboard Action */}
      <div className="flex items-center justify-between">
        <Link
          to="/student/tests"
          className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 dark:hover:text-stone-200 transition-colors"
        >
          <ArrowLeft size={15} /> Back to Assessments
        </Link>

        <button
          onClick={() => setShowLeaderboard(true)}
          className="btn-secondary btn-sm flex items-center gap-1.5 font-bold cursor-pointer"
        >
          <Trophy size={14} className="text-amber-500" /> View Leaderboard
        </button>
      </div>

      {/* Main Briefing Card */}
      <div className="card p-6 md:p-8 space-y-6">
        <div className="border-b border-[#e0dbce] dark:border-[#292524] pb-4">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-1.5">
            <div className="flex items-center gap-2 text-xs font-ibm-mono text-amber-700 dark:text-amber-400 font-semibold">
              <FileCheck size={16} /> OFFICIAL EXAMINATION LOBBY
            </div>
            <div className="flex items-center gap-1.5 text-xs font-ibm-mono bg-stone-100 dark:bg-stone-800/80 px-2.5 py-1 rounded-md border border-[#e0dbce] dark:border-stone-700 text-stone-700 dark:text-stone-300">
              <User size={13} className="text-amber-600 dark:text-amber-500" />
              <span className="text-stone-500 dark:text-stone-400">Created by:</span>
              <span className="font-semibold text-stone-900 dark:text-stone-100">
                {assessment.teacherName || assessment.creatorName || 'Faculty'}
              </span>
            </div>
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
            {assessment.title}
          </h1>
          {assessment.description && (
            <div className="mt-3 p-4 rounded-xl bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 border border-[#e0dbce] dark:border-[#292524]">
              <span className="text-[10px] font-ibm-mono uppercase tracking-wider text-stone-500 block mb-1">
                Assessment Overview &amp; Topics
              </span>
              <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed whitespace-pre-line break-words">
                {assessment.description}
              </p>
            </div>
          )}
        </div>

        {/* Structure Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-ibm-mono text-xs">
          <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60">
            <span className="text-stone-500 block mb-0.5">Faculty / Creator</span>
            <span className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5 truncate" title={assessment.teacherName || assessment.creatorName || 'Faculty'}>
              <User size={16} className="text-amber-700 dark:text-amber-400 flex-shrink-0" />
              <span className="truncate">{assessment.teacherName || assessment.creatorName || 'Faculty'}</span>
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60">
            <span className="text-stone-500 block mb-0.5">Duration</span>
            <span className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Clock size={16} className="text-amber-700" />
              {assessment.durationMinutes} Minutes
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60">
            <span className="text-stone-500 block mb-0.5">Questions</span>
            <span className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              <Award size={16} className="text-amber-700" />
              {assessment.questionCount} Questions
            </span>
          </div>

          <div className="p-3.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60">
            <span className="text-stone-500 block mb-0.5">Total Points</span>
            <span className="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-1.5">
              {assessment.totalPoints} Points
            </span>
          </div>
        </div>

        {/* Multi-Round Breakdown */}
        {Array.isArray(assessment.rounds) && assessment.rounds.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold font-ibm-mono uppercase tracking-wider text-stone-700 dark:text-stone-300">
              Assessment Rounds ({assessment.rounds.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {assessment.rounds.map((r) => {
                const isActiveTarget = activeRound?.roundNumber === r.roundNumber;
                const statusLabel = r.sessionStatus && r.sessionStatus !== 'in_progress'
                  ? 'Completed'
                  : r.status === 'pending'
                    ? 'Pending'
                    : !r.isQualified
                      ? 'Not Qualified'
                      : r.sessionStatus === 'in_progress'
                        ? 'In Progress'
                        : 'Open';
                return (
                  <div
                    key={r.roundNumber}
                    className={`p-3 rounded-lg border text-xs font-ibm-mono space-y-1 ${
                      isActiveTarget
                        ? 'border-amber-500/60 bg-amber-50/50 dark:bg-amber-950/20'
                        : 'border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/40 dark:bg-[#1c1917]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-stone-900 dark:text-stone-100">
                        Round {r.roundNumber}: {r.title}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] uppercase bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300">
                        {statusLabel}
                      </span>
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 flex flex-wrap gap-x-3">
                      <span>{r.durationMinutes} mins</span>
                      <span>{r.questionCount} Questions</span>
                      <span>{r.totalPoints} pts</span>
                      {r.roundNumber > 1 && r.qualifyFromPrevious && (
                        <span>Top {r.qualifyFromPrevious} qualify</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Schedule Window Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/40 dark:bg-[#1c1917]/40 text-xs font-ibm-mono">
          <span className="flex items-center gap-1.5 text-stone-600 dark:text-stone-400">
            <Calendar size={14} className="text-amber-600" />
            Opens: <strong className="text-stone-900 dark:text-stone-100">{new Date(assessment.startTime).toLocaleString()}</strong>
          </span>
          <span className="flex items-center gap-1.5 text-stone-600 dark:text-stone-400">
            <Clock size={14} className="text-stone-500" />
            Closes: <strong className="text-stone-900 dark:text-stone-100">{new Date(assessment.endTime).toLocaleString()}</strong>
          </span>
        </div>

        {/* Anti-Cheating & Proctoring Rules Checklist */}
        <div className="p-4 rounded-xl border border-amber-300 dark:border-amber-800/60 bg-amber-50/50 dark:bg-amber-950/20 space-y-3">
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-sm">
            <Shield size={17} /> Mandatory Proctoring & Anti-Cheating Policy
          </div>

          <ul className="space-y-2 text-xs text-stone-700 dark:text-stone-300 leading-relaxed font-ibm-sans">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 flex-shrink-0" />
              <span>
                <strong>Fullscreen Required:</strong> This assessment runs strictly in full-screen mode. Pressing Esc or leaving fullscreen is treated as a security violation.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1.5 flex-shrink-0" />
              <span>
                <strong>Strict 2-Warning Policy:</strong> Navigating away from this tab or clicking into another application records a strike. You are allowed at most <strong>2 warnings</strong>.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 flex-shrink-0" />
              <span>
                <strong>8-Second Away Timeout:</strong> If you remain outside the exam tab or window for more than <strong>8 continuous seconds</strong>, your assessment will immediately auto-submit and terminate.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600 mt-1.5 flex-shrink-0" />
              <span>
                <strong>Automatic Hard Submission on Strike 3:</strong> On your 3rd violation, your exam will be <strong>immediately locked and submitted</strong> using your saved answers and code.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 flex-shrink-0" />
              <span>
                <strong>Continuous Autosave:</strong> Watch the save indicator while answering. If a save fails, retry before leaving the page.
              </span>
            </li>
          </ul>
        </div>

        {/* Agreement Checkbox */}
        {!isCompleted && !isEnded && !isInProgress && (
          <label className="flex items-start gap-3 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] cursor-pointer select-none bg-white dark:bg-[#141210]">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-amber-600 rounded cursor-pointer"
            />
            <span className="text-xs text-stone-800 dark:text-stone-200 font-medium">
              I understand and accept the fullscreen requirement, the {assessment.proctoringConfig?.maxWarnings ?? 2}-warning policy, and agree to have my exam auto-submitted if I exceed the violation threshold.
            </span>
          </label>
        )}

        {/* Action Button */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
          {isUpcoming ? (
            <>
              <div className="flex items-center gap-2 text-xs text-stone-500 font-ibm-mono">
                <Clock size={14} className="text-amber-600" />
                <span>
                  {waitingManualStart
                    ? 'Waiting for the instructor to click Start Now'
                    : 'Entry opens automatically when the countdown finishes'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-end">
                {assessment.isRegistered ? (
                  <span className="px-3 py-2 rounded-lg text-xs font-ibm-mono font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1.5">
                    <CheckCircle2 size={15} /> Registered
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleRegister}
                    disabled={registering}
                    className="btn-secondary btn-lg cursor-pointer font-bold"
                  >
                    {registering ? 'Registering...' : 'Register for Test'}
                  </button>
                )}

                <button
                  type="button"
                  disabled
                  className="btn-primary btn-lg w-full sm:w-auto flex items-center justify-center gap-2 font-ibm-mono font-bold opacity-80 cursor-not-allowed"
                  title={waitingManualStart ? 'Waiting for instructor to start' : 'Assessment cannot start before its scheduled start time'}
                >
                  <Clock size={18} />
                  {waitingManualStart ? 'Waiting for Instructor' : `Starts in ${formatStartCountdown(effectiveStartMs - nowMs)}`}
                </button>
              </div>
            </>
          ) : isRoundBlocked ? (
            <div className="w-full text-center text-xs font-ibm-mono text-amber-700 dark:text-amber-400 py-2">
              {activeRound?.status === 'pending'
                ? `Round ${activeRound.roundNumber} has not been opened by the instructor yet.`
                : `You did not qualify for Round ${activeRound?.roundNumber}.`}
            </div>
          ) : isInProgress ? (
            <>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-ibm-mono font-semibold">
                Your session is currently active
              </span>
              <Link
                to={`/student/tests/${id}/take${activeRound?.roundNumber ? `?roundNumber=${activeRound.roundNumber}` : ''}`}
                className="btn-primary btn-lg w-full sm:w-auto flex items-center justify-center gap-2 font-bold glow-amber"
              >
                <Play size={18} />
                Resume Assessment
              </Link>
            </>
          ) : isCompleted || isEnded ? (
            <>
              <span className="text-xs text-stone-500 font-ibm-mono">
                {isCompleted && assessment.finalScore !== null
                  ? `Final Score: ${assessment.finalScore} / ${assessment.maxScore ?? assessment.totalPoints} pts`
                  : 'This assessment window has closed'}
              </span>
              <button
                type="button"
                disabled
                className="btn-secondary btn-lg w-full sm:w-auto font-ibm-mono opacity-60 cursor-not-allowed"
              >
                Assessment Concluded
              </button>
            </>
          ) : (
            <>
              <span className="text-xs text-stone-500 font-ibm-mono">
                Timer begins immediately upon entry
              </span>

              <button
                onClick={handleStartExam}
                disabled={!agreed || launching}
                className={`btn-primary btn-lg w-full sm:w-auto flex items-center justify-center gap-2 cursor-pointer font-bold ${
                  !agreed ? 'opacity-50 cursor-not-allowed' : 'glow-amber'
                }`}
              >
                <Maximize2 size={18} />
                {launching ? 'Entering Assessment...' : 'Enter Fullscreen & Begin Assessment'}
              </button>
            </>
          )}
        </div>
      </div>

      <AssessmentLeaderboardModal
        isOpen={showLeaderboard}
        onClose={() => setShowLeaderboard(false)}
        assessmentId={id}
        assessmentTitle={assessment?.title}
      />
    </div>
  );
};

export default StudentAssessmentLobbyPage;
