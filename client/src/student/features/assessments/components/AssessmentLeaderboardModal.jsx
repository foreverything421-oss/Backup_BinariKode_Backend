import { useState, useEffect } from 'react';
import {
  Trophy, Award, Clock, CheckCircle2,
  RefreshCw, X, ShieldAlert, User, Lock
} from 'lucide-react';
import studentService from '@/student/services/studentService';
import toast from 'react-hot-toast';

const AssessmentLeaderboardModal = ({ isOpen, onClose, assessmentId, assessmentTitle }) => {
  const [loading, setLoading] = useState(true);
  const [leaderboardData, setLeaderboardData] = useState(null);
  const [unpublishedMsg, setUnpublishedMsg] = useState(null);
  const [selectedRound, setSelectedRound] = useState('all'); // 'all' | number

  const fetchLeaderboard = async () => {
    if (!assessmentId) return;
    setLoading(true);
    setUnpublishedMsg(null);
    try {
      const res = await studentService.getAssessmentLeaderboard(assessmentId);
      setLeaderboardData(res.data.data);
    } catch (err) {
      if (err?.response?.status === 403) {
        setLeaderboardData(null);
        setUnpublishedMsg(err.response?.data?.message || 'Results have not been published by the instructor yet.');
      } else {
        toast.error('Failed to load assessment leaderboard.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen || !assessmentId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const res = await studentService.getAssessmentLeaderboard(assessmentId);
        if (!cancelled) {
          setUnpublishedMsg(null);
          setLeaderboardData(res.data.data);
        }
      } catch (err) {
        if (!cancelled) {
          if (err?.response?.status === 403) {
            setLeaderboardData(null);
            setUnpublishedMsg(err.response?.data?.message || 'Results have not been published by the instructor yet.');
          } else {
            toast.error('Failed to load assessment leaderboard.');
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [isOpen, assessmentId]);

  if (!isOpen) return null;

  const formatDuration = (seconds) => {
    if (seconds === undefined || seconds === null || seconds <= 0) return '0s';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  const rounds = leaderboardData?.rounds || [];
  const rawList = leaderboardData?.leaderboard || [];
  const list = (rounds.length > 1 && selectedRound !== 'all'
    ? rawList.filter((e) => (e.roundNumber || 1) === Number(selectedRound))
    : rawList
  ).map((e, idx) => ({ ...e, rank: idx + 1 }));
  const top1 = list[0];
  const top2 = list[1];
  const top3 = list[2];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xs animate-fade-in font-ibm-sans">
      <div className="card max-w-4xl w-full max-h-[92vh] flex flex-col bg-white dark:bg-[#141210] border-2 border-[#e0dbce] dark:border-[#292524] shadow-2xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#e0dbce] dark:border-[#292524] flex items-center justify-between flex-shrink-0 bg-[#f6f4ee] dark:bg-[#1c1917]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-800 flex items-center justify-center flex-shrink-0">
              <Trophy size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-stone-900 dark:text-stone-100">
                  Assessment Leaderboard
                </h3>
                <span className="badge-easy text-[10px] uppercase font-ibm-mono">
                  Live Rankings
                </span>
              </div>
              <p className="text-xs text-stone-500 font-ibm-mono truncate max-w-md">
                {assessmentTitle || leaderboardData?.title || 'Competitive Scoring Standings'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchLeaderboard}
              disabled={loading}
              className="btn-secondary btn-sm p-2 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
              title="Refresh Leaderboard"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {rounds.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-ibm-mono text-stone-500 uppercase">Round:</span>
              <button
                type="button"
                onClick={() => setSelectedRound('all')}
                className={`${selectedRound === 'all' ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} cursor-pointer`}
              >
                All Rounds ({rawList.length})
              </button>
              {rounds.map((r) => {
                const count = rawList.filter((e) => (e.roundNumber || 1) === r.roundNumber).length;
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
          {loading ? (
            <div className="py-20 text-center text-stone-500 font-ibm-mono text-xs">
              <div className="spinner w-8 h-8 mx-auto mb-2 border-stone-300 dark:border-stone-700 border-t-amber-600 dark:border-t-amber-500" />
              Calculating real-time standings and test-case scores...
            </div>
          ) : unpublishedMsg ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Lock size={26} />
              </div>
              <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                Results Not Published Yet
              </h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto font-ibm-mono">
                {unpublishedMsg}
              </p>
            </div>
          ) : list.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-stone-100 dark:bg-stone-800 text-stone-400">
                <Award size={28} />
              </div>
              <h4 className="text-sm font-bold text-stone-800 dark:text-stone-200">
                No Submissions Evaluated Yet
              </h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto font-ibm-mono">
                Participants who finish or auto-submit their assessment will appear on this leaderboard ranked by points and completion speed.
              </p>
            </div>
          ) : (
            <>
              {/* Podium for Top 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 pb-2">
                {/* 2nd Place */}
                {top2 ? (
                  <div className="card p-4 text-center order-2 sm:order-1 bg-gradient-to-t from-slate-100 dark:from-slate-900/60 to-transparent border-slate-300 dark:border-slate-800 space-y-2">
                    <div className="w-10 h-10 rounded-full mx-auto flex items-center justify-center bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold border border-slate-400">
                      🥈 2
                    </div>
                    <div>
                      <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                        {top2.studentName} {top2.isCurrentUser && '(You)'}
                      </p>
                      <span className="text-[10px] text-stone-500 font-ibm-mono">
                        {top2.questionsSolved}/{top2.totalQuestions} solved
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
                        {top1.studentName} {top1.isCurrentUser && '(You)'}
                      </p>
                      <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 font-ibm-mono">
                        Champion • {top1.questionsSolved}/{top1.totalQuestions} solved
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
                        {top3.studentName} {top3.isCurrentUser && '(You)'}
                      </p>
                      <span className="text-[10px] text-stone-500 font-ibm-mono">
                        {top3.questionsSolved}/{top3.totalQuestions} solved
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

              {/* Ranked Leaderboard Table */}
              <div className="border border-[#e0dbce] dark:border-[#292524] rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="table w-full text-left font-ibm-mono text-xs">
                    <thead>
                      <tr className="bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] text-stone-500 text-[11px]">
                        <th className="py-2.5 px-3 w-16 text-center">Rank</th>
                        <th className="py-2.5 px-4 font-ibm-sans">Participant</th>
                        <th className="py-2.5 px-3 text-center">Score</th>
                        <th className="py-2.5 px-3 text-center">Solved</th>
                        <th className="py-2.5 px-3 text-center">Time Taken</th>
                        <th className="py-2.5 px-3 text-center">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#e0dbce] dark:divide-[#292524]">
                      {list.map((entry) => {
                        const isUser = entry.isCurrentUser;
                        return (
                          <tr
                            key={entry.sessionId}
                            className={`transition-colors ${
                              isUser
                                ? 'bg-amber-500/10 dark:bg-amber-950/30 font-bold'
                                : 'hover:bg-stone-50 dark:hover:bg-stone-800/40'
                            }`}
                          >
                            <td className="py-3 px-3 text-center">
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                                  entry.rank === 1
                                    ? 'bg-amber-400 text-white'
                                    : entry.rank === 2
                                    ? 'bg-slate-300 dark:bg-slate-700 text-stone-800 dark:text-stone-200'
                                    : entry.rank === 3
                                    ? 'bg-amber-700 text-white'
                                    : 'text-stone-500'
                                }`}
                              >
                                {entry.rank}
                              </span>
                            </td>

                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                  {entry.studentName?.[0]?.toUpperCase() || <User size={13} />}
                                </div>
                                <div className="min-w-0">
                                  <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate block font-ibm-sans">
                                    {entry.studentName}
                                    {isUser && (
                                      <span className="ml-1.5 text-[10px] px-1.5 py-0.2 rounded bg-amber-600 text-white uppercase font-ibm-mono">
                                        You
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span className="text-xs font-extrabold text-amber-700 dark:text-amber-400">
                                {entry.totalScore}
                              </span>
                              <span className="text-[10px] text-stone-400"> / {entry.maxScore}</span>
                            </td>

                            <td className="py-3 px-3 text-center text-stone-600 dark:text-stone-300 text-xs">
                              {entry.questionsSolved} / {entry.totalQuestions}
                            </td>

                            <td className="py-3 px-3 text-center text-stone-600 dark:text-stone-300 text-xs">
                              <div>{formatDuration(entry.timeTakenSeconds)}</div>
                              {entry.submittedAt && (
                                <div className="text-[10px] text-stone-400 font-ibm-mono">
                                  at {new Date(entry.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-3 text-center">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase inline-flex items-center gap-1 ${
                                  entry.status === 'submitted'
                                    ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400'
                                    : entry.status === 'terminated_proctor'
                                    ? 'bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400'
                                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                                }`}
                              >
                                {entry.status === 'submitted' && <CheckCircle2 size={10} />}
                                {entry.status === 'terminated_proctor' && <ShieldAlert size={10} />}
                                {entry.status === 'terminated_proctor'
                                  ? 'Terminated'
                                  : entry.status === 'timed_out'
                                  ? 'Timed Out'
                                  : 'Submitted'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 sm:p-4 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee] dark:bg-[#1c1917] flex items-center justify-between text-xs font-ibm-mono text-stone-500">
          <span>
            Scoring: Easy 50 pts • Medium 75 pts • Hard 100 pts (Proportional Test-Case Credit)
          </span>
          <button onClick={onClose} className="btn-secondary btn-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssessmentLeaderboardModal;
