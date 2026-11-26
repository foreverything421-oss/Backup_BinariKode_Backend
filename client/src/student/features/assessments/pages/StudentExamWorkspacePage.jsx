import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Terminal, Shield, ShieldAlert, AlertTriangle, Clock,
  Play, Send, CheckCircle2, XCircle, AlertCircle, ChevronRight,
  Maximize2, RotateCcw, Check, Sun, Moon, Trophy
} from 'lucide-react';
import studentService from '@/student/services/studentService';
import { useTheme } from '@/shared/context/ThemeContext';
import { LogoBadge } from '@/shared/components/Logo';
import useProctoringWatchdog from '../hooks/useProctoringWatchdog';
import AssessmentLeaderboardModal from '../components/AssessmentLeaderboardModal';
import toast from 'react-hot-toast';

const DEFAULT_STARTER_CODE = {
  java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        // Write your solution here
        
        scanner.close();
    }
}`,
  cpp: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    // Fast I/O
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Write your solution here

    return 0;
}`,
  python: `import sys

def main():
    # Read from standard input
    # Write your solution here
    pass

if __name__ == "__main__":
    main()`,
};

const StudentExamWorkspacePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // Core assessment states
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Editor states per question
  const [codes, setCodes] = useState({}); // { [questionId]: sourceCode }
  const [languages, setLanguages] = useState({}); // { [questionId]: 'java' }
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved', 'saving', 'unsaved'

  // Timer states
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const timerRef = useRef(null);

  // Sample run states
  const [runningSample, setRunningSample] = useState(false);
  const [sampleResult, setSampleResult] = useState(null);
  const [isConsoleOpen, setIsConsoleOpen] = useState(false);

  // Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submittedOverview, setSubmittedOverview] = useState(null);

  // Synchronized refs to avoid stale closures in event listeners
  const codesRef = useRef(codes);
  useEffect(() => {
    codesRef.current = codes;
  }, [codes]);

  const languagesRef = useRef(languages);
  useEffect(() => {
    languagesRef.current = languages;
  }, [languages]);

  const sessionDataRef = useRef(sessionData);
  useEffect(() => {
    sessionDataRef.current = sessionData;
  }, [sessionData]);

  const isSubmittingRef = useRef(false);
  const submittedOverviewRef = useRef(null);

  // Debounced autosave ref
  const autosaveTimeoutRef = useRef(null);

  // 1. Hard Submission Handler (Voluntary, Timer, or Proctor Strike 3)
  const executeFinalSubmit = useCallback(
    async (reason = 'voluntary_submit') => {
      if (isSubmittingRef.current || submittedOverviewRef.current) return;
      isSubmittingRef.current = true;
      setIsSubmitting(true);

      const currentQList = sessionDataRef.current?.questions || [];
      const currentCodesMap = codesRef.current || {};
      const currentLangsMap = languagesRef.current || {};

      const finalCodes = currentQList.map((q) => {
        let cached = '';
        try {
          cached = localStorage.getItem(`assessment_${id}_${q._id}_code`) || '';
        } catch {
          // ignore
        }
        return {
          questionId: q._id,
          sourceCode: currentCodesMap[q._id] || cached || '',
          language: currentLangsMap[q._id] || 'java',
        };
      });

      try {
        const res = await studentService.submitAssessment(id, {
          reason,
          finalCodes,
        });
        submittedOverviewRef.current = res.data.data;
        setSubmittedOverview(res.data.data);
        if (reason === 'proctoring_limit_reached') {
          toast.error('Exam locked and auto-submitted due to proctoring violations.');
        } else if (reason === 'timed_out') {
          toast.error('Time expired! Your exam was automatically submitted.');
        } else {
          toast.success('Exam submitted successfully!');
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to submit exam.');
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        setShowSubmitConfirm(false);
      }
    },
    [id]
  );

  // 2. Proctoring Watchdog Hook
  const {
    warnings,
    isFullscreen,
    activeViolation,
    isTerminated,
    awayCountdown,
    requestFullscreen,
    acknowledgeWarning,
  } = useProctoringWatchdog({
    enabled: Boolean(sessionData && !submittedOverview),
    maxWarnings: sessionData?.maxWarnings ?? 2,
    initialWarnings: sessionData?.warningCount ?? 0,
    maxAwaySeconds: 8,
    onViolation: async (violation) => {
      try {
        await studentService.recordViolation(id, { type: violation.type });
      } catch {
        // Silent audit sync
      }
    },
    onAutoSubmit: () => {
      executeFinalSubmit('proctoring_limit_reached');
    },
  });

  // Auto-submit safeguard if warnings exceed max allowed
  useEffect(() => {
    if (sessionData && warnings > (sessionData.maxWarnings ?? 2) && !submittedOverview && !isSubmitting) {
      executeFinalSubmit('proctoring_limit_reached');
    }
  }, [warnings, sessionData, submittedOverview, isSubmitting, executeFinalSubmit]);

  // 3. Initialize Session & Load Drafts
  useEffect(() => {
    const initWorkspace = async () => {
      setLoading(true);
      try {
        const res = await studentService.startAssessment(id);
        const data = res.data.data;
        setSessionData(data);
        setTimeRemaining(data.timeRemainingSeconds || 0);

        // Populate initial code buffer: localStorage cache takes precedence, then saved draft, then starter template
        const initialCodes = {};
        const initialLangs = {};

        data.questions.forEach((q) => {
          const cachedLang = localStorage.getItem(`assessment_${id}_${q._id}_language`);
          const lang = cachedLang || q.savedLanguage || 'java';
          initialLangs[q._id] = lang;

          const cachedCodeForLang = localStorage.getItem(`assessment_${id}_${q._id}_code_${lang}`);
          const cachedLocal = localStorage.getItem(`assessment_${id}_${q._id}_code`);

          let codeToUse = cachedCodeForLang || cachedLocal || q.savedCode || '';

          // Detect if cached code is a mismatched language template
          const isJavaCode = codeToUse.includes('import java.util') || codeToUse.includes('public class Solution') || codeToUse.includes('Scanner scanner');
          const isCppCode = codeToUse.includes('#include <iostream>') || codeToUse.includes('using namespace std');
          const isPythonCode = codeToUse.includes('def main():') || codeToUse.includes('import sys');

          if (lang === 'cpp' && (isJavaCode || isPythonCode || !codeToUse.trim())) {
            codeToUse = q.starterCode?.cpp || DEFAULT_STARTER_CODE.cpp;
          } else if (lang === 'python' && (isJavaCode || isCppCode || !codeToUse.trim())) {
            codeToUse = q.starterCode?.python || DEFAULT_STARTER_CODE.python;
          } else if (lang === 'java' && (isCppCode || isPythonCode || !codeToUse.trim())) {
            codeToUse = q.starterCode?.java || DEFAULT_STARTER_CODE.java;
          } else if (!codeToUse.trim()) {
            codeToUse = q.starterCode?.[lang] || DEFAULT_STARTER_CODE[lang] || '';
          }

          initialCodes[q._id] = codeToUse;
        });

        setCodes(initialCodes);
        setLanguages(initialLangs);

        // Request fullscreen on workspace entry
        if (!document.fullscreenElement) {
          try {
            await document.documentElement.requestFullscreen();
          } catch (e) {
            // Browser might require direct user gesture
          }
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to initialize exam workspace.');
        navigate('/student/tests');
      } finally {
        setLoading(false);
      }
    };

    initWorkspace();
  }, [id, navigate]);

  // 4. Timer Countdown Loop
  useEffect(() => {
    if (loading || submittedOverview || timeRemaining <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          executeFinalSubmit('timed_out');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [executeFinalSubmit, loading, submittedOverview, timeRemaining]);

  // 5. Keystroke Autosave Engine (0ms local cache + 2.5s debounced server sync)
  const handleCodeChange = (newVal, overrideLang) => {
    if (!sessionData) return;
    const currentQ = sessionData.questions[currentQuestionIdx];
    if (!currentQ) return;

    const qId = currentQ._id;
    const updated = newVal !== undefined ? newVal : '';
    const activeLang = overrideLang || languages[qId] || 'java';

    // A. 0ms instant local cache
    setCodes((prev) => ({ ...prev, [qId]: updated }));
    try {
      localStorage.setItem(`assessment_${id}_${qId}_code`, updated);
      localStorage.setItem(`assessment_${id}_${qId}_code_${activeLang}`, updated);
      localStorage.setItem(`assessment_${id}_${qId}_language`, activeLang);
    } catch (e) {
      // storage quota fallback
    }

    // B. Debounced cloud sync
    setSaveStatus('unsaved');
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);

    autosaveTimeoutRef.current = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        await studentService.autosaveDraft(id, {
          questionId: qId,
          code: updated,
          language: activeLang,
        });
        setSaveStatus('saved');
      } catch (e) {
        setSaveStatus('unsaved');
      }
    }, 2500);
  };

  // 5b. Language Switch Handler
  const handleLanguageSwitch = (newL) => {
    if (!sessionData) return;
    const currentQ = sessionData.questions[currentQuestionIdx];
    if (!currentQ) return;

    const qId = currentQ._id;
    const oldL = languages[qId] || 'java';
    if (newL === oldL) return;

    // Save previous code with its specific language tag
    try {
      localStorage.setItem(`assessment_${id}_${qId}_code_${oldL}`, currentCode);
      localStorage.setItem(`assessment_${id}_${qId}_language`, newL);
    } catch (e) {}

    setLanguages((prev) => ({ ...prev, [qId]: newL }));

    // 1. If user previously worked in this new language, restore that code
    const cachedForNewL = localStorage.getItem(`assessment_${id}_${qId}_code_${newL}`);
    if (cachedForNewL && cachedForNewL.trim()) {
      handleCodeChange(cachedForNewL, newL);
      return;
    }

    // 2. Check if current code is an untouched starter template from the previous language
    const isOldTemplate =
      !currentCode.trim() ||
      currentCode.trim() === (currentQ.starterCode?.[oldL] || '').trim() ||
      currentCode.trim() === (DEFAULT_STARTER_CODE[oldL] || '').trim() ||
      (oldL === 'java' && (currentCode.includes('public class Solution') && currentCode.includes('Scanner scanner'))) ||
      (oldL === 'cpp' && (currentCode.includes('#include <iostream>') && currentCode.includes('using namespace std'))) ||
      (oldL === 'python' && (currentCode.includes('def main():') && currentCode.includes('__name__')));

    const newTemplate = currentQ.starterCode?.[newL] || DEFAULT_STARTER_CODE[newL] || '';

    if (isOldTemplate) {
      handleCodeChange(newTemplate, newL);
    } else {
      if (
        window.confirm(
          `Switch to ${newL.toUpperCase()} starter template? Your code written for ${oldL.toUpperCase()} is preserved and will be restored if you switch back.`
        )
      ) {
        handleCodeChange(newTemplate, newL);
      } else {
        handleCodeChange(currentCode, newL);
      }
    }
  };

  // 6. Run Sample Tests on visible test cases
  const handleRunSample = async () => {
    const currentQ = sessionData.questions[currentQuestionIdx];
    const sourceCode = codes[currentQ._id] || '';
    const language = languages[currentQ._id] || 'java';

    if (!sourceCode.trim()) {
      toast.error('Write some code before testing.');
      return;
    }

    setRunningSample(true);
    setSampleResult(null);
    setIsConsoleOpen(true);

    try {
      const sampleInput = currentQ.examples?.[0]?.input || '';
      const sampleOutput = currentQ.examples?.[0]?.output || '';
      const res = await studentService.runCode(currentQ._id, {
        sourceCode,
        language,
        customInput: sampleInput,
        expectedOutput: sampleOutput,
      });
      setSampleResult(res.data.data);
      if (res.data.data.status === 'accepted') {
        toast.success('Sample test passed! Output matches expected output.');
      } else if (res.data.data.status === 'wrong_answer') {
        toast.error('Sample test failed: Output does not match expected output.');
      } else {
        toast.error(`Execution: ${res.data.data.status?.replace(/_/g, ' ')}`);
      }
    } catch (err) {
      toast.error('Sample execution failed.');
    } finally {
      setRunningSample(false);
    }
  };

  // 7. Prevent Copy / Paste / Cut in proctored code editor
  const handleEditorDidMount = (editor, monaco) => {
    // Intercept keyboard shortcuts (Ctrl+C, Ctrl+V, Ctrl+X, Cmd+C, Cmd+V, Cmd+X)
    editor.onKeyDown((e) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const key = e.browserEvent?.key?.toLowerCase();
      const isClipboardKey =
        key === 'c' ||
        key === 'v' ||
        key === 'x' ||
        e.keyCode === monaco.KeyCode.KeyC ||
        e.keyCode === monaco.KeyCode.KeyV ||
        e.keyCode === monaco.KeyCode.KeyX;

      if (isCtrlOrCmd && isClipboardKey) {
        e.preventDefault();
        e.stopPropagation();
        toast.error('Copy, paste, and cut are disabled in proctored exam mode.', {
          id: 'exam-no-clipboard',
        });
      }
    });

    // Intercept DOM paste, copy, cut, and right-click on the editor DOM node
    const domNode = editor.getDomNode();
    if (domNode) {
      const blockClipboardAction = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toast.error('Clipboard actions (copy/paste/cut) are disabled.', {
          id: 'exam-no-clipboard',
        });
      };

      domNode.addEventListener('paste', blockClipboardAction, true);
      domNode.addEventListener('copy', blockClipboardAction, true);
      domNode.addEventListener('cut', blockClipboardAction, true);
      domNode.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
      }, true);
    }
  };

  // Format countdown clock HH:MM:SS
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center font-ibm-sans">
        <div className="text-center text-stone-500 dark:text-stone-400">
          <div className="spinner w-8 h-8 mx-auto mb-2 border-stone-300 dark:border-stone-700 border-t-amber-600 dark:border-t-amber-500" />
          <p className="text-sm font-medium">Entering proctored examination workspace...</p>
        </div>
      </div>
    );
  }

  // Final Overview Screen after Submit / Terminate
  if (submittedOverview) {
    return (
      <div className="h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center p-4 font-ibm-sans animate-fade-in">
        <div className="card max-w-lg w-full text-center p-8 space-y-6 shadow-2xl">
          <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
            <CheckCircle2 size={32} />
          </div>

          <div>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              Assessment Concluded
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-ibm-mono mt-1">
              {submittedOverview.terminationReason?.includes('proctor')
                ? 'Session was terminated and auto-submitted due to proctoring violations.'
                : 'Your examination solutions have been securely submitted and graded.'}
            </p>
          </div>

          <div className="bg-[#f6f4ee] dark:bg-[#1c1917] p-4 rounded-xl border border-[#e0dbce] dark:border-[#292524] space-y-2 font-ibm-mono text-xs">
            <div className="flex justify-between">
              <span className="text-stone-500">Verdict Status:</span>
              <span className="font-bold uppercase text-stone-900 dark:text-stone-100">
                {submittedOverview.status?.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Total Score:</span>
              <span className="font-bold text-amber-700 dark:text-amber-400 text-sm">
                {submittedOverview.totalScore} / {submittedOverview.maxScore} pts
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone-500">Challenges Evaluated:</span>
              <span>{submittedOverview.submissions?.length || 0}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
            <button
              onClick={() => setShowLeaderboard(true)}
              className="btn-secondary btn-md w-full flex items-center justify-center gap-1.5 font-bold cursor-pointer"
            >
              <Trophy size={16} className="text-amber-500" /> View Leaderboard
            </button>
            <button
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
                navigate('/student/tests');
              }}
              className="btn-primary btn-md w-full cursor-pointer"
            >
              Return to Assessments
            </button>
          </div>

          <AssessmentLeaderboardModal
            isOpen={showLeaderboard}
            onClose={() => setShowLeaderboard(false)}
            assessmentId={id}
            assessmentTitle={sessionData?.title}
          />
        </div>
      </div>
    );
  }

  const currentQ = sessionData.questions[currentQuestionIdx];
  const currentCode = codes[currentQ._id] || '';
  const currentLang = languages[currentQ._id] || 'java';

  return (
    <div className="h-screen flex flex-col bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 font-ibm-sans overflow-hidden select-none">
      {/* Top Proctored Exam Header */}
      <header className="h-14 bg-white dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] px-4 flex items-center justify-between flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <LogoBadge size={28} />
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate block max-w-[220px]" title={sessionData.title}>
                  {sessionData.title}
                </span>
                {(sessionData.teacherName || sessionData.creatorName) && (
                  <span className="text-[10px] font-ibm-mono text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800/80 px-1.5 py-0.5 rounded border border-[#e0dbce] dark:border-stone-700 truncate max-w-[140px]" title={sessionData.teacherName || sessionData.creatorName}>
                    Faculty: {sessionData.teacherName || sessionData.creatorName}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-ibm-mono text-amber-700 dark:text-amber-400 font-semibold">
                PROCTORED EXAM ENVIRONMENT
              </span>
            </div>
          </div>

          {/* Question Selector Tabs */}
          <div className="flex items-center gap-1.5 ml-2">
            {sessionData.questions.map((q, idx) => {
              const hasCode = (codes[q._id] || '').trim().length > 0;
              return (
                <button
                  key={q._id}
                  onClick={() => setCurrentQuestionIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-ibm-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                    currentQuestionIdx === idx
                      ? 'bg-amber-700 dark:bg-amber-600 text-white font-bold shadow-2xs'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                >
                  <span>Q{idx + 1}</span>
                  {hasCode && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center / Right Toolbar: Autosave status, Warning counter, Live Countdown Clock, Submit */}
        <div className="flex items-center gap-3 font-ibm-mono text-xs">
          {/* Autosave Status */}
          <span className="hidden md:flex items-center gap-1 text-[11px] text-stone-400 dark:text-stone-500">
            <span
              className={`w-2 h-2 rounded-full ${
                saveStatus === 'saved'
                  ? 'bg-emerald-500'
                  : saveStatus === 'saving'
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-stone-400'
              }`}
            />
            {saveStatus === 'saved' ? 'Autosaved' : saveStatus === 'saving' ? 'Syncing...' : 'Unsaved'}
          </span>

          {/* Warning Strike Badge */}
          <div
            className={`px-2.5 py-1 rounded-lg border flex items-center gap-1 font-bold ${
              warnings > 1
                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 animate-pulse'
                : warnings === 1
                ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-400'
                : 'bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400'
            }`}
            title="Proctoring Warning Counter"
          >
            <ShieldAlert size={14} />
            <span>
              {warnings} / {sessionData.maxWarnings} Strikes
            </span>
          </div>

          {/* Countdown Clock */}
          <div
            className={`px-3 py-1 rounded-lg border font-bold flex items-center gap-1.5 ${
              timeRemaining < 300
                ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 animate-pulse'
                : 'bg-[#f6f4ee] dark:bg-[#1c1917] border-[#e0dbce] dark:border-[#292524] text-stone-900 dark:text-stone-100'
            }`}
          >
            <Clock size={14} className="text-amber-600" />
            <span>{formatTime(timeRemaining)}</span>
          </div>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
          </button>

          {/* Finish & Submit Button */}
          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="btn-primary btn-sm flex items-center gap-1.5 font-bold cursor-pointer"
          >
            <Send size={13} />
            <span>Finish & Submit</span>
          </button>
        </div>
      </header>

      {/* Main Dual Workspace Pane */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Pane: Question Description, Examples & Constraints */}
        <div
          className="w-full md:w-[45%] h-full flex flex-col border-r border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] overflow-y-auto p-5 space-y-4 select-none"
          onCopy={(e) => {
            e.preventDefault();
            toast.error('Copying is disabled during this assessment.', { id: 'exam-no-clipboard' });
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#e0dbce] dark:border-[#292524] pb-3">
            <div>
              <span className="text-[10px] font-ibm-mono font-bold uppercase text-amber-700 dark:text-amber-400">
                Question {currentQuestionIdx + 1} of {sessionData.questions.length}
              </span>
              <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100 mt-0.5">
                {currentQ.title}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge-easy">{currentQ.difficulty}</span>
              <span className="text-xs font-ibm-mono font-bold px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                {currentQ.points} pts
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="prose prose-sm dark:prose-invert max-w-none text-stone-700 dark:text-stone-300 text-xs leading-relaxed whitespace-pre-wrap font-ibm-sans">
            {currentQ.description}
          </div>

          {/* Input & Output Format */}
          {(currentQ.inputFormat || currentQ.outputFormat) && (
            <div className="space-y-3 bg-[#f6f4ee]/60 dark:bg-[#1c1917]/60 p-3.5 rounded-xl border border-[#e0dbce] dark:border-[#292524] text-xs">
              {currentQ.inputFormat && (
                <div>
                  <span className="font-bold text-stone-900 dark:text-stone-100 block mb-1">
                    Input Format:
                  </span>
                  <p className="text-stone-600 dark:text-stone-400 font-ibm-mono whitespace-pre-wrap">
                    {currentQ.inputFormat}
                  </p>
                </div>
              )}
              {currentQ.outputFormat && (
                <div className="pt-2 border-t border-[#e0dbce] dark:border-[#292524]">
                  <span className="font-bold text-stone-900 dark:text-stone-100 block mb-1">
                    Output Format:
                  </span>
                  <p className="text-stone-600 dark:text-stone-400 font-ibm-mono whitespace-pre-wrap">
                    {currentQ.outputFormat}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Examples */}
          {currentQ.examples?.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Sample Test Cases
              </h3>
              {currentQ.examples.map((ex, i) => (
                <div
                  key={i}
                  className="bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 rounded-lg border border-[#e0dbce] dark:border-[#292524] p-3 text-xs space-y-1.5 font-ibm-mono"
                >
                  <span className="font-bold text-stone-700 dark:text-stone-300">
                    Example {i + 1}:
                  </span>
                  <div>
                    <span className="text-stone-500 block text-[11px]">Input:</span>
                    <pre className="bg-white dark:bg-[#141210] p-1.5 rounded border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 overflow-x-auto">
                      {ex.input}
                    </pre>
                  </div>
                  <div>
                    <span className="text-stone-500 block text-[11px]">Output:</span>
                    <pre className="bg-white dark:bg-[#141210] p-1.5 rounded border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 overflow-x-auto">
                      {ex.output}
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Constraints */}
          {currentQ.constraints?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Constraints
              </h3>
              <ul className="list-disc list-inside space-y-1 text-xs font-ibm-mono text-stone-700 dark:text-stone-300 bg-[#f6f4ee]/70 dark:bg-[#1c1917]/70 p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
                {currentQ.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right Pane: Editor & Console Runner */}
        <div className="w-full md:w-[55%] h-full flex flex-col bg-white dark:bg-[#141210] overflow-hidden">
          {/* Sub-header: Language selector & Sample runner */}
          <div className="h-10 bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] px-4 flex items-center justify-between flex-shrink-0 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-ibm-mono text-stone-500 text-[11px]">Language:</span>
              <select
                value={currentLang}
                onChange={(e) => handleLanguageSwitch(e.target.value)}
                className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 text-xs rounded px-2 py-0.5 outline-none cursor-pointer font-ibm-mono"
              >
                <option value="java">Java (OpenJDK 21)</option>
                <option value="python">Python 3.12</option>
                <option value="cpp">C++ (GCC 14)</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  const template = currentQ.starterCode?.[currentLang] || DEFAULT_STARTER_CODE[currentLang] || '';
                  if (
                    window.confirm(
                      `Reset code to ${currentLang.toUpperCase()} starter template? Any unsaved edits will be lost.`
                    )
                  ) {
                    handleCodeChange(template, currentLang);
                    toast.success('Code reset to starter template.');
                  }
                }}
                className="btn-secondary btn-sm py-0.5 px-2 text-[11px] flex items-center gap-1 cursor-pointer text-stone-600 dark:text-stone-300 ml-1"
                title="Reset code to starter template"
              >
                <RotateCcw size={11} />
                <span>Reset</span>
              </button>
            </div>

            <button
              onClick={handleRunSample}
              disabled={runningSample}
              className="btn-secondary btn-sm py-1 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Play size={12} className={runningSample ? 'animate-spin' : ''} />
              <span>{runningSample ? 'Testing...' : 'Run Sample Tests'}</span>
            </button>
          </div>

          {/* Monaco Editor */}
          <div
            className="flex-1 relative overflow-hidden"
            onPaste={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toast.error('Pasting code is disabled in proctored exam mode.', {
                id: 'exam-no-clipboard',
              });
            }}
            onCopy={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toast.error('Copying code is disabled in proctored exam mode.', {
                id: 'exam-no-clipboard',
              });
            }}
            onCut={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toast.error('Cut is disabled in proctored exam mode.', {
                id: 'exam-no-clipboard',
              });
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <Editor
              height="100%"
              language={currentLang === 'java' ? 'java' : currentLang === 'python' ? 'python' : 'cpp'}
              value={currentCode}
              theme={isDark ? 'vs-dark' : 'vs'}
              onChange={handleCodeChange}
              onMount={handleEditorDidMount}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
                padding: { top: 12 },
                fontFamily: "'IBM Plex Mono', 'JetBrains Mono', monospace",
                contextmenu: false,
                copyWithSyntaxHighlighting: false,
              }}
            />
          </div>

          {/* Bottom Console Drawer for Sample Runs */}
          {isConsoleOpen && (
            <div className="h-44 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee] dark:bg-[#141210] flex flex-col flex-shrink-0 animate-slide-up">
              <div className="px-4 py-1.5 border-b border-[#e0dbce] dark:border-[#292524] flex items-center justify-between text-xs font-ibm-mono">
                <span className="font-bold text-stone-700 dark:text-stone-300">
                  Sample Execution Output
                </span>
                <button
                  onClick={() => setIsConsoleOpen(false)}
                  className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                >
                  ✕ Close
                </button>
              </div>
              <div className="flex-1 p-3 overflow-y-auto font-ibm-mono text-xs">
                {runningSample ? (
                  <div className="text-stone-500 flex items-center gap-2">
                    <div className="spinner w-4 h-4" /> Running code against visible sample tests...
                  </div>
                ) : sampleResult ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-stone-500">Verdict:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          sampleResult.status === 'accepted'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                            : sampleResult.status === 'wrong_answer'
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {sampleResult.status === 'accepted'
                          ? 'ACCEPTED (Passed Sample Test)'
                          : sampleResult.status === 'wrong_answer'
                          ? 'WRONG ANSWER (Output Mismatch)'
                          : sampleResult.status?.replace(/_/g, ' ')?.toUpperCase()}
                      </span>
                    </div>

                    {/* Diff View if Expected Output is present */}
                    {sampleResult.expectedOutput !== undefined && sampleResult.expectedOutput !== null && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                        <div>
                          <span className="text-stone-500 block text-[10px] font-semibold">Expected Output:</span>
                          <pre className="bg-white dark:bg-[#1c1917] p-2 rounded border border-emerald-300 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400 font-mono text-[11px] whitespace-pre-wrap">
                            {sampleResult.expectedOutput || '(empty)'}
                          </pre>
                        </div>
                        <div>
                          <span className="text-stone-500 block text-[10px] font-semibold">Your Actual Output:</span>
                          <pre className={`p-2 rounded border font-mono text-[11px] whitespace-pre-wrap ${
                            sampleResult.status === 'accepted'
                              ? 'bg-white dark:bg-[#1c1917] border-emerald-300 dark:border-emerald-900/60 text-emerald-700 dark:text-emerald-400'
                              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-900 text-rose-700 dark:text-rose-400'
                          }`}>
                            {sampleResult.actualOutput !== undefined ? sampleResult.actualOutput : sampleResult.stdout || '(empty)'}
                          </pre>
                        </div>
                      </div>
                    )}

                    {!sampleResult.expectedOutput && sampleResult.stdout && (
                      <div>
                        <span className="text-stone-500 block text-[10px]">Standard Output:</span>
                        <pre className="bg-white dark:bg-[#1c1917] p-2 rounded border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 whitespace-pre-wrap">
                          {sampleResult.stdout}
                        </pre>
                      </div>
                    )}

                    {sampleResult.compile_output && (
                      <div>
                        <span className="text-red-500 block text-[10px]">Compiler Errors:</span>
                        <pre className="bg-red-50 dark:bg-red-950/40 p-2 rounded border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 whitespace-pre-wrap">
                          {sampleResult.compile_output}
                        </pre>
                      </div>
                    )}

                    {sampleResult.stderr && !sampleResult.compile_output && (
                      <div>
                        <span className="text-amber-500 block text-[10px]">Runtime Error / Trace:</span>
                        <pre className="bg-amber-50 dark:bg-amber-950/40 p-2 rounded border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 whitespace-pre-wrap">
                          {sampleResult.stderr}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-stone-400">Click &quot;Run Sample Tests&quot; to execute.</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          1. FULLSCREEN REQUIRED BLOCKING OVERLAY
          Triggers immediately when user exits fullscreen window
      ───────────────────────────────────────────────────────────── */}
      {!isFullscreen && !activeViolation?.isTerminated && !isTerminated && !submittedOverview && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in font-ibm-sans">
          <div className="card max-w-lg w-full bg-white dark:bg-[#141210] border-2 border-amber-600 dark:border-amber-500 text-center p-8 space-y-5 shadow-2xl animate-slide-up">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800 animate-pulse">
              <Maximize2 size={36} />
            </div>

            <div>
              <span className="text-xs font-ibm-mono font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest block mb-1">
                EXAMINATION BLOCKED
              </span>
              <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
                Fullscreen Mode Required
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                You have exited full-screen mode. Examination questions, code editor, and tests are hidden until you return to fullscreen.
              </p>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/40 p-3.5 rounded-lg border border-amber-200 dark:border-amber-800/60 text-xs font-ibm-mono space-y-1.5 text-left text-amber-900 dark:text-amber-300">
              <div>⚠️ Exiting fullscreen or navigating away records a strike against your account.</div>
              <div>🚨 Current Violations: <strong>{warnings} / {sessionData?.maxWarnings ?? 2} Strikes</strong></div>
              {awayCountdown !== null && (
                <div className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5 animate-pulse pt-1 border-t border-amber-200 dark:border-amber-800">
                  <Clock size={13} />
                  <span>CRITICAL: Auto-submitting in {awayCountdown}s! Re-enter fullscreen now!</span>
                </div>
              )}
            </div>

            <button
              onClick={requestFullscreen}
              className="btn-primary btn-lg w-full font-bold cursor-pointer flex items-center justify-center gap-2 glow-amber"
            >
              <Maximize2 size={18} /> Re-enter Fullscreen & Continue
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. PROCTORING WARNING MODAL (Strikes 1 and 2)
      ───────────────────────────────────────────────────────────── */}
      {activeViolation && !activeViolation.isTerminated && !isTerminated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full bg-white dark:bg-[#141210] border-2 border-red-500 text-center p-6 space-y-4 shadow-2xl animate-slide-up">
            <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 animate-bounce">
              <ShieldAlert size={32} />
            </div>

            <div>
              <span className="text-xs font-ibm-mono font-bold text-red-600 uppercase tracking-widest block mb-1">
                SECURITY VIOLATION DETECTED
              </span>
              <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                Warning Strike {activeViolation.strike} of {sessionData.maxWarnings}
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                {activeViolation.message}
              </p>
            </div>

            <div className="bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-800/60 text-[11px] text-red-800 dark:text-red-300 font-ibm-mono text-left space-y-1">
              <div>⚠️ Event: {activeViolation.type?.replace(/_/g, ' ')}</div>
              <div>
                🚨 <strong>Critical:</strong> Max away limit is 8 seconds. On strike {sessionData.maxWarnings + 1} or after 8s away, your test auto-submits.
              </div>
              {awayCountdown !== null && (
                <div className="text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5 animate-pulse pt-1 border-t border-red-200 dark:border-red-800">
                  <Clock size={12} />
                  <span>Auto-submitting in {awayCountdown}s!</span>
                </div>
              )}
            </div>

            <button
              onClick={acknowledgeWarning}
              className="btn-danger btn-md w-full font-bold cursor-pointer flex items-center justify-center gap-2"
            >
              <Maximize2 size={16} /> I Understand & Re-enter Fullscreen
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          3. PROCTORING TERMINATION (STRIKE 3) AUTO-SUBMIT OVERLAY
          Permanently locks the test and auto-submits
      ───────────────────────────────────────────────────────────── */}
      {(activeViolation?.isTerminated || isTerminated || warnings > (sessionData?.maxWarnings ?? 2)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg animate-fade-in font-ibm-sans">
          <div className="card max-w-lg w-full bg-white dark:bg-[#141210] border-2 border-red-600 text-center p-8 space-y-5 shadow-2xl animate-slide-up">
            <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800 animate-pulse">
              <ShieldAlert size={36} />
            </div>

            <div>
              <span className="text-xs font-ibm-mono font-bold text-red-600 uppercase tracking-widest block mb-1">
                MAXIMUM WARNING LIMIT EXCEEDED
              </span>
              <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
                Exam Terminated & Auto-Submitted
              </h2>
              <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                You accumulated {warnings} security violation strikes. Your assessment has been permanently frozen and auto-submitted to your instructor.
              </p>
            </div>

            <div className="bg-red-50 dark:bg-red-950/40 p-4 rounded-xl border border-red-200 dark:border-red-800 text-xs font-ibm-mono text-red-800 dark:text-red-300 space-y-1.5">
              <div className="flex justify-between">
                <span>Violations Recorded:</span>
                <span className="font-bold">{warnings} Strikes</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="font-bold uppercase text-red-700 dark:text-red-400">
                  {isSubmitting ? 'Evaluating & Saving Solutions...' : 'Auto-Submitted (Terminated)'}
                </span>
              </div>
            </div>

            {isSubmitting ? (
              <div className="py-2 text-xs font-ibm-mono text-stone-400 flex items-center justify-center gap-2">
                <div className="spinner w-4 h-4 border-t-red-600" />
                Finalizing score and test cases evaluation...
              </div>
            ) : submittedOverview ? (
              <button
                onClick={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen().catch(() => {});
                  }
                  navigate('/student/tests');
                }}
                className="btn-danger btn-md w-full font-bold cursor-pointer"
              >
                View Assessment Results
              </button>
            ) : (
              <button
                onClick={() => executeFinalSubmit('proctoring_limit_reached')}
                className="btn-danger btn-md w-full font-bold cursor-pointer"
              >
                Confirm & View Results
              </button>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          EXAM SUBMISSION CONFIRMATION MODAL
      ───────────────────────────────────────────────────────────── */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800 flex items-center justify-center flex-shrink-0">
                <Send size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Submit Assessment Solutions?
                </h3>
                <p className="text-xs text-stone-500">
                  Confirm your code submissions across all {sessionData.questions.length} questions.
                </p>
              </div>
            </div>

            <div className="bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs font-ibm-mono">
              {sessionData.questions.map((q, idx) => {
                const hasCode = (codes[q._id] || '').trim().length > 0;
                return (
                  <div key={q._id} className="flex items-center justify-between">
                    <span className="text-stone-700 dark:text-stone-300">
                      Q{idx + 1}: {q.title}
                    </span>
                    <span
                      className={`font-semibold ${
                        hasCode ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {hasCode ? 'Code Ready' : 'Empty'}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="btn-secondary btn-sm cursor-pointer"
              >
                Continue Working
              </button>
              <button
                onClick={() => executeFinalSubmit('voluntary_submit')}
                disabled={isSubmitting}
                className="btn-primary btn-sm flex items-center gap-1.5 cursor-pointer font-bold"
              >
                {isSubmitting ? 'Evaluating...' : 'Yes, Submit Final Exam'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentExamWorkspacePage;
