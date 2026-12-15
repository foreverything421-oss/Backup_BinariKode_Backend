import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Clock, Save, Play, Send, CheckCircle2, ArrowLeft, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { learningService } from '@/student/services/learningService';
import useProctoringWatchdog from '@/student/features/assessments/hooks/useProctoringWatchdog';

const formatSeconds = (msLeft) => {
  const secs = Math.max(0, Math.floor(msLeft / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const LearningAssessmentPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('mcq');
  const [activeCodeIndex, setActiveCodeIndex] = useState(0);
  const [mcqMap, setMcqMap] = useState({});
  const [codeMap, setCodeMap] = useState({});
  const [runOutput, setRunOutput] = useState({});
  const [runningItem, setRunningItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msLeft, setMsLeft] = useState(0);
  const [finalResult, setFinalResult] = useState(() => location.state?.result || null);

  const loadActive = useCallback(async () => {
    setLoading(true);
    try {
      const res = await learningService.getActiveAssessment();
      const active = res.data?.data?.activeAttempt || null;
      if (!active) {
        setAttempt(null);
        return;
      }
      setAttempt(active);
      const nextMcq = {};
      for (const ans of active.mcqAnswers || []) nextMcq[ans.itemId] = ans.selectedOptionIds || [];
      setMcqMap(nextMcq);

      const nextCode = {};
      for (const ans of active.codingAnswers || []) {
        nextCode[ans.itemId] = { language: ans.language || 'python', sourceCode: ans.sourceCode || '' };
      }
      setCodeMap(nextCode);
      setTab((active.mcqItems || []).length ? 'mcq' : 'coding');
      setMsLeft(new Date(active.expiresAt).getTime() - Date.now());
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not load active learning assessment.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (finalResult) { setLoading(false); return; }
    loadActive();
  }, [loadActive, finalResult]);

  // Active attempts open in the same proctored exam room as college assessments.
  useEffect(() => { if (attempt && !finalResult) navigate('/student/learning/assessment/take', { replace: true }); }, [attempt, finalResult, navigate]);

  const handleSubmit = useCallback(async (reason = 'submitted') => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    try {
      await learningService.autosaveAssessment(attempt._id, {
        mcqAnswers: Object.entries(mcqMap).map(([itemId, selectedOptionIds]) => ({ itemId, selectedOptionIds })),
        codingAnswers: Object.entries(codeMap).map(([itemId, val]) => ({ itemId, ...val })),
      });
      const res = await learningService.submitAssessment(attempt._id, { reason });
      setFinalResult(res.data?.data || null);
      toast.success('Assessment evaluated cleanly.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  }, [attempt, submitting, mcqMap, codeMap]);

  useEffect(() => {
    if (!attempt || finalResult) return undefined;
    const timer = setInterval(() => {
      const rem = new Date(attempt.expiresAt).getTime() - Date.now();
      setMsLeft(rem);
      if (rem <= 0) {
        clearInterval(timer);
        handleSubmit('timed_out');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, finalResult, handleSubmit]);

  // Formal assessments use the same protected-screen watchdog as teacher assessments: forced fullscreen, tab-switch/blur detection, server-recorded strikes, auto-submit.
  const proctor = useProctoringWatchdog({
    enabled: Boolean(attempt && !finalResult),
    maxWarnings: attempt?.maxWarnings ?? 2,
    initialWarnings: attempt?.warningCount ?? 0,
    forceFullscreen: true,
    autoSubmitOnViolations: true,
    onViolation: async (violation) => learningService.recordAssessmentViolation(attempt._id, { type: violation.type }),
    onAutoSubmit: () => handleSubmit('proctoring_limit_reached'),
  });

  const handleAutosave = async () => {
    if (!attempt || saving) return;
    setSaving(true);
    try {
      await learningService.autosaveAssessment(attempt._id, {
        mcqAnswers: Object.entries(mcqMap).map(([itemId, selectedOptionIds]) => ({ itemId, selectedOptionIds })),
        codingAnswers: Object.entries(codeMap).map(([itemId, val]) => ({ itemId, ...val })),
      });
      toast.success('Draft saved.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Autosave failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleRunCoding = async (item) => {
    const cur = codeMap[item.itemId] || { language: 'python', sourceCode: item.starterCode?.python || '' };
    setRunningItem(item.itemId);
    try {
      const res = await learningService.runAssessmentCoding(attempt._id, item.itemId, cur);
      setRunOutput((prev) => ({ ...prev, [item.itemId]: res.data?.data || null }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Execution failed.');
    } finally {
      setRunningItem(null);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-stone-500">Loading active assessment session...</div>;
  }

  if (finalResult?.status === 'invalidated') {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-600 mx-auto" />
        <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">Assessment ended — proctoring limit reached</h2>
        <p className="text-sm text-stone-600 dark:text-stone-400">This attempt was not graded and nothing about your level, badges or roadmap has changed. You can start it again from the beginning.</p>
        <button onClick={() => navigate('/student/practice?tab=learning')} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium">Back to Learning Path</button>
      </div>
    );
  }

  if (finalResult?.evaluation) {
    const ev = finalResult.evaluation;
    return (
      <div className="p-6 max-w-3xl mx-auto space-y-6">
        <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-6 space-y-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className={`w-7 h-7 ${ev.passed ? 'text-emerald-500' : 'text-amber-500'}`} />
            <div>
              <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100 capitalize">
                {finalResult.assessmentType.replace(/_/g, ' ')} Result
              </h1>
              <p className="text-sm text-stone-500">
                Score: {ev.totalScore} / {ev.maxScore} ({ev.percentage}%) · {ev.passed ? 'Passed' : 'Targeted Support Activated'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm bg-stone-50 dark:bg-stone-950/60 p-4 rounded-lg border border-stone-200 dark:border-stone-800">
            <div>
              <div className="text-xs text-stone-500">Active Level</div>
              <div className="font-semibold capitalize text-stone-900 dark:text-stone-100">{ev.recommendedLevel || 'beginner'}</div>
            </div>
            <div>
              <div className="text-xs text-stone-500">Active Stage</div>
              <div className="font-semibold capitalize text-stone-900 dark:text-stone-100">
                {(ev.recommendedStage || 'core_learning').replace(/_/g, ' ')}
              </div>
            </div>
          </div>

          {ev.badgeAwarded && (
            <div className="p-3 rounded-lg bg-emerald-100/80 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-sm">
              Completion badge awarded and next curriculum activated!
            </div>
          )}

          {ev.mentorAssistanceRecommended && (
            <div className="p-3 rounded-lg bg-amber-100/80 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Additional guided decomposition and teacher/mentor support recommended before your next retake.
            </div>
          )}

          <button
            onClick={() => navigate('/student/practice?tab=learning')}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium"
          >
            Return to Learning Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <p className="text-stone-600 dark:text-stone-400 text-sm">No active learning assessment found.</p>
        <button
          onClick={() => navigate('/student/practice?tab=learning')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Learning Dashboard
        </button>
      </div>
    );
  }

  const codingItems = attempt.codingItems || [];
  const currentCoding = codingItems[activeCodeIndex];

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-5">
      {attempt && !finalResult && (
        <>
          {!proctor.isFullscreen && !proctor.isTerminated && (
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/90">
              <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 border-2 border-amber-600 p-6 text-center space-y-3">
                <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">Fullscreen required</h2>
                <p className="text-xs text-stone-600 dark:text-stone-300">This assessment is protected. Stay in fullscreen and on this tab. Strikes: {proctor.warnings} / {attempt.maxWarnings ?? 2}.{proctor.fullscreenCountdown !== null && ` Return within ${proctor.fullscreenCountdown}s.`}</p>
                <button type="button" onClick={proctor.requestFullscreen} className="btn-primary btn-md w-full">Enter fullscreen</button>
              </div>
            </div>
          )}
          {proctor.activeViolation && !proctor.activeViolation.isTerminated && !proctor.isTerminated && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85">
              <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 border-2 border-red-500 p-6 text-center space-y-3">
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">Proctoring warning {proctor.activeViolation.strike} of {attempt.maxWarnings ?? 2}</h3>
                <p className="text-xs text-stone-600 dark:text-stone-300">{proctor.activeViolation.message}</p>
                <button type="button" onClick={proctor.dismissViolation} className="btn-danger btn-md w-full">Return to assessment</button>
              </div>
            </div>
          )}
          {(proctor.activeViolation?.isTerminated || proctor.isTerminated) && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95">
              <div className="max-w-md w-full rounded-xl bg-white dark:bg-stone-900 border-2 border-red-600 p-6 text-center">
                <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">Assessment ended</h3>
                <p className="text-xs text-stone-600 dark:text-stone-300 mt-2">Too many proctoring violations. Your answers are being submitted.</p>
              </div>
            </div>
          )}
        </>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-4">
        <div>
          <h1 className="text-lg font-bold capitalize text-stone-900 dark:text-stone-100">
            {attempt.assessmentType.replace(/_/g, ' ')} — {attempt.targetLevel} (Attempt #{attempt.retakeNumber})
          </h1>
          <p className="text-xs text-stone-500">Protected evaluation cases stay hidden until submission grading finishes.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-sm font-mono font-semibold text-stone-900 dark:text-stone-100">
            <Clock className="w-4 h-4 text-amber-500" />
            {formatSeconds(msLeft)}
          </div>
          <button
            onClick={handleAutosave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 text-sm text-stone-700 dark:text-stone-200"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            onClick={() => handleSubmit('submitted')}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Assessment'}
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2">
        {(attempt.mcqItems || []).length > 0 && (
          <button
            onClick={() => setTab('mcq')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'mcq' ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'}`}
          >
            Conceptual MCQs ({attempt.mcqItems.length})
          </button>
        )}
        {codingItems.length > 0 && (
          <button
            onClick={() => setTab('coding')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === 'coding' ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'}`}
          >
            Coding Problems ({codingItems.length})
          </button>
        )}
      </div>

      {tab === 'mcq' && (
        <div className="space-y-4">
          {(attempt.mcqItems || []).map((item, idx) => {
            const selected = mcqMap[item.itemId] || [];
            return (
              <div key={item.itemId} className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-3">
                <div className="font-medium text-sm text-stone-900 dark:text-stone-100">
                  {idx + 1}. {item.prompt}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {item.options.map((opt) => {
                    const active = selected.includes(opt.id);
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() =>
                          setMcqMap((prev) => ({
                            ...prev,
                            [item.itemId]: item.multipleCorrect
                              ? active
                                ? selected.filter((id) => id !== opt.id)
                                : [...selected, opt.id]
                              : [opt.id],
                          }))
                        }
                        className={`text-left p-3 rounded-lg border text-sm transition ${
                          active
                            ? 'border-amber-500 bg-amber-500/10 text-stone-900 dark:text-stone-100'
                            : 'border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        <span className="font-semibold mr-2">{opt.id}.</span>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'coding' && currentCoding && (
        <div className="space-y-4">
          <div className="flex gap-2">
            {codingItems.map((c, idx) => (
              <button
                key={c.itemId}
                onClick={() => setActiveCodeIndex(idx)}
                className={`px-3 py-1.5 rounded text-xs font-medium ${idx === activeCodeIndex ? 'bg-amber-600 text-white' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300'}`}
              >
                Q{idx + 1}: {c.title}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-3">
              <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">{currentCoding.title}</h2>
              <p className="text-sm text-stone-700 dark:text-stone-300 whitespace-pre-wrap">{currentCoding.description}</p>
              <div className="text-xs text-stone-500 space-y-1">
                <div><strong>Input:</strong> {currentCoding.inputFormat}</div>
                <div><strong>Output:</strong> {currentCoding.outputFormat}</div>
              </div>
              {(currentCoding.publicSampleCases || []).map((tc, i) => (
                <div key={i} className="rounded bg-stone-50 dark:bg-stone-950 p-3 text-xs font-mono border border-stone-200 dark:border-stone-800">
                  <div>Input:\n{tc.input}</div>
                  <div className="mt-1">Expected:\n{tc.expectedOutput}</div>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <select
                  value={codeMap[currentCoding.itemId]?.language || 'python'}
                  onChange={(e) => {
                    const nextLang = e.target.value;
                    setCodeMap((prev) => ({
                      ...prev,
                      [currentCoding.itemId]: {
                        language: nextLang,
                        sourceCode: prev[currentCoding.itemId]?.sourceCode || currentCoding.starterCode?.[nextLang] || '',
                      },
                    }));
                  }}
                  className="rounded border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 px-2.5 py-1 text-xs"
                >
                  {(currentCoding.supportedLanguages || ['python', 'java', 'cpp', 'c']).map((lang) => (
                    <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                  ))}
                </select>
                <button
                  onClick={() => handleRunCoding(currentCoding)}
                  disabled={runningItem === currentCoding.itemId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-semibold"
                >
                  <Play className="w-3.5 h-3.5" />
                  {runningItem === currentCoding.itemId ? 'Running...' : 'Run & Evaluate'}
                </button>
              </div>
              <textarea
                rows={14}
                value={codeMap[currentCoding.itemId]?.sourceCode || ''}
                onChange={(e) =>
                  setCodeMap((prev) => ({
                    ...prev,
                    [currentCoding.itemId]: {
                      language: prev[currentCoding.itemId]?.language || 'python',
                      sourceCode: e.target.value,
                    },
                  }))
                }
                className="w-full font-mono text-xs rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-950 p-3 text-stone-900 dark:text-stone-100"
              />
              {runOutput[currentCoding.itemId] && (
                <div className="rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 p-3 text-xs space-y-1">
                  <div className="font-semibold">
                    Verdict: {runOutput[currentCoding.itemId].status} ({runOutput[currentCoding.itemId].passedTests} / {runOutput[currentCoding.itemId].totalTests} passed)
                  </div>
                  {(runOutput[currentCoding.itemId].sampleResults || []).map((sr) => (
                    <div key={sr.index} className={sr.passed ? 'text-emerald-600' : 'text-red-500'}>
                      Sample #{sr.index}: {sr.status}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningAssessmentPage;
