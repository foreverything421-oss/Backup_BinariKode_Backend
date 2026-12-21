import ConsoleResizeHandle from '@/shared/components/ConsoleResizeHandle';
import TestCasePanel, { TestCaseRunResults, FailedTestCaseCard } from '@/shared/components/TestCasePanel';
import { casesFromExamples, addCase, MAX_TEST_CASES } from '@/shared/components/testCaseUtils';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Terminal, Clock, Play, Send, CheckCircle2,
  ChevronRight, Maximize2, RotateCcw, Check,
  Sun, Moon, Trophy, Copy, ClipboardPaste, ShieldCheck, ShieldAlert, UploadCloud
} from 'lucide-react';
import studentService from '@/student/services/studentService';
import { useTheme } from '@/shared/hooks/useTheme';
import { LogoBadge } from '@/shared/components/Logo';
import useProctoringWatchdog from '../hooks/useProctoringWatchdog';
import AssessmentLeaderboardModal from '../components/AssessmentLeaderboardModal';
import toast from 'react-hot-toast';

import { workspaceQuestions } from '../components/examSections.mjs';

const VALID_LANGUAGES = ['java', 'python', 'cpp'];
const normalizeLang = (lang) =>
  typeof lang === 'string' && VALID_LANGUAGES.includes(lang.toLowerCase()) ? lang.toLowerCase() : 'java';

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

// MCQ prompts may contain fenced code blocks; keep their line breaks and show them as code.
const McqPrompt = ({ text }) => (
  <div className="space-y-3">{String(text || '').split(/```[a-zA-Z0-9+]*\n?/).map((part, i) => i % 2
    ? <pre key={i} className="bg-[#fbfaf7] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] rounded-lg p-3 text-sm font-ibm-mono overflow-x-auto">{part.replace(/\n$/, '')}</pre>
    : part.trim() && <h1 key={i} className="text-xl font-semibold whitespace-pre-wrap">{part.trim()}</h1>)}</div>
);

const StudentExamWorkspacePage = ({ adapter = null } = {}) => {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const roundNumberParam = searchParams.get('roundNumber');
  const id = adapter?.id ?? params.id;
  const svc = adapter?.service || studentService;   // learning assessments reuse this room through an adapter
  const svcRef = useRef(svc);
  const onSubmittedRef = useRef(adapter?.onSubmitted);
  const exitPathRef = useRef(adapter?.exitPath || '/student/tests');
  useEffect(() => {
    svcRef.current = svc;
    onSubmittedRef.current = adapter?.onSubmitted;
    exitPathRef.current = adapter?.exitPath || '/student/tests';
  }, [svc, adapter?.onSubmitted, adapter?.exitPath]);
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // Core assessment states
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const [mcqAnswers, setMcqAnswers] = useState({});
  const [mcqSaveStatus, setMcqSaveStatus] = useState({});
  const mcqAnswersRef = useRef({});
  const mcqSaveQueue = useRef(Promise.resolve());
  const saveMcqAnswer = (questionId, selectedOptionIds) => {
    if (isSubmittingRef.current || submittedOverviewRef.current) return;
    mcqAnswersRef.current = { ...mcqAnswersRef.current, [questionId]: selectedOptionIds };
    setMcqAnswers(mcqAnswersRef.current);
    setMcqSaveStatus((previous) => ({ ...previous, [questionId]: 'saving' }));
    mcqSaveQueue.current = mcqSaveQueue.current.catch(() => {}).then(async () => {
      try {
        await svc.autosaveDraft(id, { questionId, selectedOptionIds });
        if (mcqAnswersRef.current[questionId] === selectedOptionIds) setMcqSaveStatus((previous) => ({ ...previous, [questionId]: 'saved' }));
      } catch {
        if (mcqAnswersRef.current[questionId] === selectedOptionIds) setMcqSaveStatus((previous) => ({ ...previous, [questionId]: 'error' }));
      }
    });
  };

  // Editor states per question
  const [codes, setCodes] = useState({}); // { [questionId]: sourceCode }
  const [languages, setLanguages] = useState({}); // { [questionId]: 'java' }
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved', 'saving', 'unsaved'
  const [confirmResetQId, setConfirmResetQId] = useState(null);

  // Session clipboard for convenient copy/paste within and across question editors
  const [examClipboard, setExamClipboard] = useState(() => {
    try {
      return sessionStorage.getItem(`exam_clipboard_${id}`) || '';
    } catch {
      return '';
    }
  });
  const editorInstanceRef = useRef(null);

  // Server-anchored timer state (immune to interval drift & sleep/wake stalls)
  const [endEpochMs, setEndEpochMs] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
  const timerRef = useRef(null);

  // Per-question isolated Run & Submit Code states (keyed by questionId)
  const [runningByQ, setRunningByQ] = useState({}); // { [qId]: 'run' | 'submit' | null }
  const [customCasesByQ, setCustomCasesByQ] = useState({}); // { [qId]: [{ input, expectedOutput }] }
  const [caseFocusByQ, setCaseFocusByQ] = useState({}); // { [qId]: { index } }
  const [customResultsByQ, setCustomResultsByQ] = useState({});
  const [runResultsByQ, setRunResultsByQ] = useState({}); // { [qId]: result }
  const [submitResultsByQ, setSubmitResultsByQ] = useState({}); // { [qId]: result }
  const [consoleOpenByQ, setConsoleOpenByQ] = useState({}); // { [qId]: boolean }
  const [consoleTabByQ, setConsoleTabByQ] = useState({}); // { [qId]: 'run' | 'submit' }

  // Final Assessment Submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [submittedOverview, setSubmittedOverview] = useState(null);

  // Synchronized refs to avoid stale closures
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
  const autosaveTimeoutRef = useRef(null);

  // 1. Final Assessment Submission Handler
  const executeFinalSubmit = useCallback(
    async (reason = 'voluntary_submit') => {
      if (isSubmittingRef.current || submittedOverviewRef.current) return;
      isSubmittingRef.current = true;
      setIsSubmitting(true);

      const currentQList = sessionDataRef.current?.questions || [];
      const currentCodesMap = codesRef.current || {};
      const currentLangsMap = languagesRef.current || {};

      const finalCodes = currentQList.filter((q) => q.type !== 'mcq').map((q) => {
        let cached = undefined;
        try {
          const val = localStorage.getItem(`assessment_${id}_${q._id}_code`);
          if (val !== null) cached = val;
        } catch {
          // ignore
        }
        const source =
          currentCodesMap[q._id] !== undefined
            ? currentCodesMap[q._id]
            : cached !== undefined
            ? cached
            : '';
        return {
          questionId: q._id,
          sourceCode: source,
          language: normalizeLang(currentLangsMap[q._id]),
        };
      });

      try {
        await mcqSaveQueue.current;
        const res = await svcRef.current.submitAssessment(id, {
          reason,
          finalCodes,
          finalMcqAnswers: Object.entries(mcqAnswersRef.current).map(([questionId, selectedOptionIds]) => ({ questionId, selectedOptionIds })),
        });
        submittedOverviewRef.current = res.data.data;
        if (onSubmittedRef.current) { onSubmittedRef.current(res.data.data); return; }
        setSubmittedOverview(res.data.data);
        if (reason === 'proctoring_limit_reached') {
          toast.error('Exam locked and auto-submitted due to proctoring violations.');
        } else if (reason === 'timed_out') {
          toast.error('Time expired! Your exam was automatically submitted.');
        } else {
          toast.success('Assessment submitted successfully!');
        }
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to submit assessment.');
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        setShowSubmitConfirm(false);
      }
    },
    [id]
  );

  // 2. Smart Proctoring Watchdog Hook (detects real tab switches & fullscreen exits, ignores OS/charging notifications)
  const {
    warnings,
    isFullscreen,
    activeViolation,
    dismissViolation,
    isTerminated,
    fullscreenCountdown,
    requestFullscreen,
    wakeLockActive,
  } = useProctoringWatchdog({
    enabled: Boolean(sessionData && !submittedOverview),
    maxWarnings: sessionData?.maxWarnings ?? 2,
    initialWarnings: sessionData?.warningCount ?? 0,
    forceFullscreen: sessionData?.proctoringConfig?.forceFullscreen !== false,
    autoSubmitOnViolations: sessionData?.proctoringConfig?.autoSubmitOnViolations !== false,
    onViolation: async (violation) => {
      return svc.recordViolation(id, { type: violation.type });
    },
    onAutoSubmit: () => {
      executeFinalSubmit('proctoring_limit_reached');
    },
  });

  // 3. Initialize Session & Load Drafts
  useEffect(() => {
    let cancelled = false;
    const initWorkspace = async () => {
      try {
        const res = await svcRef.current.startAssessment(id, roundNumberParam);
        if (cancelled) return;
        const rawData = res.data.data;
        const data = { ...rawData, questions: workspaceQuestions(rawData) };
        const restoredAnswers = Object.fromEntries((data.mcqAnswers || []).map((answer) => [answer.questionId, answer.selectedOptionIds]));
        mcqAnswersRef.current = restoredAnswers;
        setMcqAnswers(restoredAnswers);
        setSessionData(data);

        const initialSeconds = Math.max(0, Number(data.timeRemainingSeconds) || 0);
        setTimeRemaining(initialSeconds);
        setEndEpochMs(Date.now() + initialSeconds * 1000);

        const initialCodes = {};
        const initialLangs = {};

        data.questions.filter((q) => q.type !== 'mcq').forEach((q) => {
          const rawCachedLang = localStorage.getItem(`assessment_${id}_${q._id}_language`);
          const lang = VALID_LANGUAGES.includes(rawCachedLang)
            ? rawCachedLang
            : normalizeLang(q.savedLanguage);
          if (rawCachedLang && rawCachedLang !== lang) {
            try {
              localStorage.setItem(`assessment_${id}_${q._id}_language`, lang);
            } catch {
              // ignore
            }
          }
          initialLangs[q._id] = lang;

          const cachedCodeForLang = localStorage.getItem(`assessment_${id}_${q._id}_code_${lang}`);
          const cachedLocal = localStorage.getItem(`assessment_${id}_${q._id}_code`);

          let codeToUse =
            cachedCodeForLang !== null
              ? cachedCodeForLang
              : cachedLocal !== null
              ? cachedLocal
              : q.savedCode !== undefined
              ? q.savedCode
              : '';

          if (!cachedCodeForLang && !cachedLocal && !codeToUse.trim()) {
            codeToUse = q.starterCode?.[lang] || DEFAULT_STARTER_CODE[lang] || '';
          }

          initialCodes[q._id] = codeToUse;
        });

        setCodes(initialCodes);
        setLanguages(initialLangs);

        // Restore any previous per-question submission badges
        if (Array.isArray(data.questionSubmissions) && data.questionSubmissions.length > 0) {
          const restoredSubs = {};
          data.questionSubmissions.forEach((sub) => {
            restoredSubs[sub.questionId] = {
              ...sub,
              status: sub.allPassed ? 'accepted' : 'wrong_answer',
            };
          });
          setSubmitResultsByQ(restoredSubs);
        }

        if (!document.fullscreenElement) {
          try {
            await document.documentElement.requestFullscreen();
          } catch {
            // User gesture may be required by browser
          }
        }
      } catch (err) {
        if (!cancelled) {
          toast.error(err.response?.data?.message || 'Failed to initialize exam workspace.');
          navigate(exitPathRef.current);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    initWorkspace();
    return () => { cancelled = true; };
  }, [id, navigate, roundNumberParam]);

  // 4. Drift-Free Server-Anchored Timer Loop
  useEffect(() => {
    if (loading || submittedOverview || endEpochMs === null) return;

    const computeRemaining = () =>
      Math.max(0, Math.ceil((endEpochMs - Date.now()) / 1000));

    const initialLeft = computeRemaining();
    if (initialLeft <= 0) {
      executeFinalSubmit('timed_out');
      return;
    }

    timerRef.current = setInterval(() => {
      const left = computeRemaining();
      setTimeRemaining(left);
      if (left <= 0) {
        clearInterval(timerRef.current);
        executeFinalSubmit('timed_out');
      }
    }, 500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [loading, submittedOverview, endEpochMs, executeFinalSubmit]);

  // 5. Keystroke Autosave Engine (0ms local cache + 2.5s debounced server sync)
  const handleCodeChange = (newVal, overrideLang, targetQuestionId) => {
    if (!sessionData) return;
    const currentQ = sessionData.questions[currentQuestionIdx];
    const qId = targetQuestionId || currentQ?._id;
    if (!qId) return;

    const updated = newVal !== undefined ? newVal : '';
    const activeLang = normalizeLang(overrideLang || languagesRef.current[qId]);

    setCodes((prev) => ({ ...prev, [qId]: updated }));
    try {
      localStorage.setItem(`assessment_${id}_${qId}_code`, updated);
      localStorage.setItem(`assessment_${id}_${qId}_code_${activeLang}`, updated);
      localStorage.setItem(`assessment_${id}_${qId}_language`, activeLang);
    } catch {
      // storage quota fallback
    }

    setSaveStatus('unsaved');
    if (autosaveTimeoutRef.current) clearTimeout(autosaveTimeoutRef.current);

    autosaveTimeoutRef.current = setTimeout(async () => {
      setSaveStatus('saving');
      try {
        await svc.autosaveDraft(id, {
          questionId: qId,
          code: updated,
          language: activeLang,
        });
        setSaveStatus('saved');
      } catch {
        setSaveStatus('unsaved');
      }
    }, 2500);
  };

  // 5b. Smooth Per-Language Switcher (never throws errors or native popups)
  const handleLanguageSwitch = (newL) => {
    if (!sessionData) return;
    const currentQ = sessionData.questions[currentQuestionIdx];
    if (!currentQ) return;

    const qId = currentQ._id;
    const oldL = languages[qId] || 'java';
    if (newL === oldL) return;

    const outgoingCode = codes[qId] !== undefined ? codes[qId] : '';

    // Persist outgoing buffer strictly under its own language key
    try {
      localStorage.setItem(`assessment_${id}_${qId}_code_${oldL}`, outgoingCode);
      localStorage.setItem(`assessment_${id}_${qId}_language`, newL);
    } catch {
      // ignore storage quota errors
    }

    setLanguages((prev) => ({ ...prev, [qId]: newL }));
    setConfirmResetQId(null);

    let cachedForNewL = null;
    try {
      cachedForNewL = localStorage.getItem(`assessment_${id}_${qId}_code_${newL}`);
    } catch {
      cachedForNewL = null;
    }

    if (cachedForNewL !== null) {
      handleCodeChange(cachedForNewL, newL, qId);
      return;
    }

    const newTemplate = currentQ.starterCode?.[newL] || DEFAULT_STARTER_CODE[newL] || '';
    handleCodeChange(newTemplate, newL, qId);
  };

  // Student's own test cases for a question; defaults to the question's examples
  const getCasesForQuestion = (question) => {
    if (!question) return [];
    const saved = customCasesByQ[question._id];
    if (saved?.length) return saved;
    const fromExamples = casesFromExamples(question.examples);
    return fromExamples.length ? fromExamples : [{ input: '', expectedOutput: '' }];
  };

  // "Add as test case" from a failed submission
  const handleAddTestCase = (question, testCase) => {
    const added = addCase(getCasesForQuestion(question), testCase);
    if (!added) {
      toast.error(`You can keep at most ${MAX_TEST_CASES} test cases. Remove one first.`);
      return;
    }
    setCustomCasesByQ((prev) => ({ ...prev, [question._id]: added.cases }));
    setCaseFocusByQ((prev) => ({ ...prev, [question._id]: { index: added.index } }));
    setConsoleTabByQ((prev) => ({ ...prev, [question._id]: 'custom' }));
    toast.success(`Added as Case ${added.index + 1}. Click "Run test cases" to try it.`);
  };

  // 6a. Run Sample Test Cases for Current Question ONLY
  const handleRunSample = async (customMode = false) => {
    const currentQ = sessionData?.questions?.[currentQuestionIdx];
    if (!currentQ) return;

    const targetQId = currentQ._id;
    const sourceCode = codesRef.current[targetQId] || '';
    const language = normalizeLang(languagesRef.current[targetQId]);

    if (!sourceCode.trim()) {
      toast.error('Write some code before testing.');
      return;
    }

    setRunningByQ((prev) => ({ ...prev, [targetQId]: customMode ? 'custom' : 'run' }));
    setConsoleTabByQ((prev) => ({ ...prev, [targetQId]: customMode ? 'custom' : 'run' }));
    setConsoleOpenByQ((prev) => ({ ...prev, [targetQId]: true }));

    try {
      const res = await svc.runAssessmentQuestion(id, targetQId, {
        sourceCode,
        language,
        ...(customMode ? { testCases: getCasesForQuestion(currentQ) } : {}),
      });
      const result = res.data.data;
      if (customMode) {
        setCustomResultsByQ(prev => ({ ...prev, [targetQId]: result }));
        return;
      }
      setRunResultsByQ((prev) => ({ ...prev, [targetQId]: result }));
      if (result.status === 'accepted') {
        toast.success(
          `Sample tests passed (${result.passedTests ?? 1}/${result.totalTests ?? 1})!`
        );
      } else if (result.status === 'wrong_answer') {
        toast.error(
          `Sample test failed (${result.passedTests ?? 0}/${result.totalTests ?? 1} passed).`
        );
      } else {
        toast.error(`Execution: ${result.status?.replace(/_/g, ' ')}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Sample execution failed.');
    } finally {
      setRunningByQ((prev) => ({ ...prev, [targetQId]: null }));
    }
  };

  // 6b. Submit Code (Evaluates ALL Sample + Hidden Test Cases for Current Question)
  const handleSubmitQuestionCode = async () => {
    const currentQ = sessionData?.questions?.[currentQuestionIdx];
    if (!currentQ) return;

    const targetQId = currentQ._id;
    const sourceCode = codesRef.current[targetQId] || '';
    const language = normalizeLang(languagesRef.current[targetQId]);

    if (!sourceCode.trim()) {
      toast.error('Write some code before submitting.');
      return;
    }

    setRunningByQ((prev) => ({ ...prev, [targetQId]: 'submit' }));
    setConsoleTabByQ((prev) => ({ ...prev, [targetQId]: 'submit' }));
    setConsoleOpenByQ((prev) => ({ ...prev, [targetQId]: true }));

    try {
      const res = await svc.submitAssessmentQuestion(id, targetQId, {
        sourceCode,
        language,
      });
      const result = res.data.data;
      setSubmitResultsByQ((prev) => ({ ...prev, [targetQId]: result }));

      if (result.allPassed) {
        toast.success(
          `All ${result.passedTests}/${result.totalTests} test cases passed! (${result.score}/${result.maxQuestionPoints} pts)`
        );
      } else {
        toast.error(
          `Passed ${result.passedTests}/${result.totalTests} test cases. Check the failed cases below and try again.`
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Code submission failed.');
    } finally {
      setRunningByQ((prev) => ({ ...prev, [targetQId]: null }));
    }
  };

  // 7. Editor Mount + Internal/Cross-Editor Copy & Paste Support
  const saveToExamClipboard = useCallback(
    (text) => {
      if (text === undefined || text === null) return;
      setExamClipboard(text);
      try {
        sessionStorage.setItem(`exam_clipboard_${id}`, text);
      } catch {
        // ignore storage quota errors
      }
    },
    [id]
  );

  const handleCopyEditorSelection = useCallback(() => {
    const editor = editorInstanceRef.current;
    if (!editor) return;
    const model = editor.getModel();
    const selection = editor.getSelection();
    let selectedText = '';
    if (model && selection && !selection.isEmpty()) {
      selectedText = model.getValueInRange(selection);
    } else if (model) {
      selectedText = model.getValue();
    }
    if (!selectedText) {
      toast.error('Editor is empty — nothing to copy.');
      return;
    }
    saveToExamClipboard(selectedText);
    toast.success('Copied to exam clipboard. Use the Paste button in any question editor.');
  }, [saveToExamClipboard]);

  const handlePasteFromExamClipboard = useCallback(() => {
    const editor = editorInstanceRef.current;
    if (!editor) return;

    let textToPaste = examClipboard;
    if (!textToPaste) {
      try {
        textToPaste = sessionStorage.getItem(`exam_clipboard_${id}`) || '';
      } catch {
        textToPaste = '';
      }
    }
    if (!textToPaste) {
      toast.error('Exam clipboard is empty. Select code and click Copy first.');
      return;
    }

    const selection = editor.getSelection();
    if (selection) {
      editor.executeEdits('exam-paste', [
        {
          range: selection,
          text: textToPaste,
          forceMoveMarkers: true,
        },
      ]);
      editor.focus();
    }
  }, [examClipboard, id]);

  const handleEditorDidMount = (editor, monaco) => {
    editorInstanceRef.current = editor;

    // Disable Ctrl/Cmd+C, Ctrl/Cmd+V, Ctrl/Cmd+X; use toolbar Copy & Paste buttons only
    editor.onKeyDown((e) => {
      const isCtrlOrCmd = e.ctrlKey || e.metaKey;
      const key = e.browserEvent?.key?.toLowerCase();
      const isClipboardShortcut =
        (isCtrlOrCmd &&
          (key === 'c' ||
            key === 'v' ||
            key === 'x' ||
            e.keyCode === monaco.KeyCode.KeyC ||
            e.keyCode === monaco.KeyCode.KeyV ||
            e.keyCode === monaco.KeyCode.KeyX)) ||
        (e.shiftKey && e.keyCode === monaco.KeyCode.Insert) ||
        (isCtrlOrCmd && e.keyCode === monaco.KeyCode.Insert);

      if (isClipboardShortcut) {
        e.preventDefault();
        e.stopPropagation();
        toast.error('Ctrl+C / Ctrl+V / Ctrl+X are disabled. Use the Copy & Paste buttons above.', {
          id: 'exam-use-buttons',
        });
      }
    });

    const domNode = editor.getDomNode();
    if (domNode) {
      const blockSystemClipboard = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toast.error('System clipboard is disabled. Use the Copy & Paste buttons above.', {
          id: 'exam-use-buttons',
        });
      };

      domNode.addEventListener('copy', blockSystemClipboard, true);
      domNode.addEventListener('cut', blockSystemClipboard, true);
      domNode.addEventListener('paste', blockSystemClipboard, true);
      domNode.addEventListener(
        'contextmenu',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
        },
        true
      );
    }
  };

  // Format countdown clock HH:MM:SS
  const formatTime = (seconds) => {
    const safe = Math.max(0, Number(seconds) || 0);
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center font-ibm-sans">
        <div className="text-center space-y-3">
          <div className="spinner w-10 h-10 mx-auto border-amber-600" />
          <p className="text-sm font-ibm-mono text-stone-600 dark:text-stone-400">
            Initializing Assessment Workspace...
          </p>
        </div>
      </div>
    );
  }

  // Show Final Submission Overview Screen
  if (submittedOverview) {
    return (
      <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center p-6 font-ibm-sans">
        <div className="card max-w-xl w-full p-8 text-center space-y-6 shadow-xl border-amber-500/30">
          <div className="w-16 h-16 rounded-full mx-auto flex items-center justify-center bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
            <CheckCircle2 size={36} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100">
              Assessment Submitted
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
              {submittedOverview.status === 'timed_out'
                ? 'Exam timer elapsed. Your saved answers were submitted.'
                : 'Your assessment answers have been submitted.'}
            </p>
          </div>

          <div className="bg-[#fbfaf7] dark:bg-[#1c1917] p-5 rounded-xl border border-[#e0dbce] dark:border-[#292524] space-y-3 font-ibm-mono text-sm">
            <div className="flex justify-between items-center text-stone-600 dark:text-stone-300">
              <span>Status:</span>
              <span className="font-bold uppercase text-amber-700 dark:text-amber-400">
                {submittedOverview.status?.replace(/_/g, ' ')}
              </span>
            </div>
            <div className="flex justify-between items-center text-stone-600 dark:text-stone-300">
              <span>Evaluated Total Score:</span>
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {submittedOverview.resultsPending ? 'Results pending release' : `${submittedOverview.totalScore} / ${submittedOverview.maxScore} pts`}
              </span>
            </div>
            <div className="flex justify-between items-center text-stone-600 dark:text-stone-300 text-xs">
              <span>Questions submitted:</span>
              <span>{sessionData?.questions?.length || 0} Questions</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setShowLeaderboard(true)}
              className="btn-secondary btn-lg flex-1 flex items-center justify-center gap-2 cursor-pointer font-bold border-amber-500/40 text-amber-800 dark:text-amber-400"
            >
              <Trophy size={18} /> View Class Leaderboard
            </button>
            <button
              onClick={() => {
                if (document.fullscreenElement) {
                  document.exitFullscreen().catch(() => {});
                }
                navigate(adapter?.exitPath || '/student/tests');
              }}
              className="btn-primary btn-lg flex-1 flex items-center justify-center gap-2 cursor-pointer font-bold"
            >
              Return to Assessments <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <AssessmentLeaderboardModal
          isOpen={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
          assessmentId={id}
        />
      </div>
    );
  }

  const currentQ = sessionData?.questions?.[currentQuestionIdx];
  if (!currentQ) return null;

  const qId = currentQ._id;
  const activeSaveStatus = currentQ.type === 'mcq' ? (mcqSaveStatus[qId] === 'error' ? 'unsaved' : mcqSaveStatus[qId] || 'saved') : saveStatus;
  const currentCode = codes[qId] !== undefined ? codes[qId] : '';
  const currentLang = normalizeLang(languages[qId]);
  const currentRunResult = runResultsByQ[qId] || null;
  const currentSubmitResult = submitResultsByQ[qId] || null;
  const currentRunning = runningByQ[qId] || null;
  const isCurrentConsoleOpen = Boolean(consoleOpenByQ[qId]);
  const currentConsoleTab = consoleTabByQ[qId] || (currentSubmitResult ? 'submit' : 'run');
  const hasNextQuestion = currentQuestionIdx < (sessionData?.questions?.length || 0) - 1;

  return (
    <div className="h-screen flex flex-col bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 font-ibm-sans overflow-hidden">
      {/* Top Assessment Header */}
      <header className="min-h-14 py-2 gap-2 flex-wrap bg-white dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] px-4 flex items-center justify-between flex-shrink-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <LogoBadge size={28} />
            <div className="hidden lg:block">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate block max-w-[200px]" title={sessionData.title}>
                  {sessionData.title}
                </span>
                {(sessionData.teacherName || sessionData.creatorName) && (
                  <span className="text-[10px] font-ibm-mono text-stone-500 dark:text-stone-400 bg-stone-100 dark:bg-stone-800/80 px-1.5 py-0.5 rounded border border-[#e0dbce] dark:border-stone-700 truncate max-w-[130px]">
                    Faculty: {sessionData.teacherName || sessionData.creatorName}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-ibm-mono text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck size={11} />
                EXAM SESSION ACTIVE{wakeLockActive ? ' • SCREEN AWAKE' : ''}
              </span>
            </div>
          </div>

          {/* Question Selector Tabs */}
          <div className="flex items-center gap-1.5 ml-1 overflow-x-auto">
            {sessionData.questions.map((q, idx) => {
              const hasCode = q.type === 'mcq' ? Boolean(mcqAnswers[q._id]?.length) : (codes[q._id] || '').trim().length > 0;
              const qSub = submitResultsByQ[q._id];
              const qAllPassed = Boolean(qSub?.allPassed);
              return (
                <button
                  key={q._id}
                  onClick={() => {
                    setCurrentQuestionIdx(idx);
                    setConfirmResetQId(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-ibm-mono font-medium transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ${
                    currentQuestionIdx === idx
                      ? 'bg-amber-700 dark:bg-amber-600 text-white font-bold shadow-2xs'
                      : qAllPassed
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                  }`}
                >
                  <span>Q{idx + 1}</span>
                  {qAllPassed ? (
                    <Check size={12} className="text-emerald-400" />
                  ) : hasCode ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {/* Center / Right Toolbar: Autosave status, Fullscreen Resume (non-blocking), Timer, Submit Assessment */}
        <div className="flex items-center gap-2.5 font-ibm-mono text-xs shrink-0 max-w-full overflow-x-auto">
          <span className="hidden xl:flex items-center gap-1 text-[11px] text-stone-400 dark:text-stone-500">
            <span
              className={`w-2 h-2 rounded-full ${
                activeSaveStatus === 'saved'
                  ? 'bg-emerald-500'
                  : activeSaveStatus === 'saving'
                  ? 'bg-amber-500 animate-ping'
                  : 'bg-stone-400'
              }`}
            />
            {activeSaveStatus === 'saved' ? 'Autosaved' : activeSaveStatus === 'saving' ? 'Syncing...' : 'Unsaved'}
          </span>

          {!isFullscreen && (
            <button
              type="button"
              onClick={requestFullscreen}
              className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-[11px] font-semibold flex items-center gap-1 hover:bg-amber-100 cursor-pointer"
              title="Re-enter Fullscreen"
            >
              <Maximize2 size={12} /> Resume Fullscreen
            </button>
          )}

          {/* Proctoring Strike Counter Badge */}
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
              {warnings} / {sessionData.maxWarnings ?? 2} Strikes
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

          <button
            onClick={toggleTheme}
            className="p-1.5 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg transition-colors cursor-pointer"
            title="Toggle Theme"
          >
            {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
          </button>

          {/* 3rd Primary Action: Submit Assessment */}
          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="btn-primary btn-sm flex items-center gap-1.5 font-bold cursor-pointer"
          >
            <Send size={13} />
            <span>Submit Assessment</span>
          </button>
        </div>
      </header>

      {sessionData.sections?.length > 0 && <nav aria-label="Exam sections" className="flex gap-2 p-2 overflow-x-auto border-b border-stone-400/30">
        {sessionData.sections.map((section) => <button type="button" key={section.id} className={currentQ.sectionId === section.id ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'} onClick={() => setCurrentQuestionIdx(sessionData.questions.findIndex((question) => question.sectionId === section.id))}>{section.title}</button>)}
      </nav>}
      {currentQ.type === 'mcq' ? <main className="flex-1 overflow-y-auto p-4 sm:p-8"><div className="max-w-3xl mx-auto space-y-5">
        <div className="flex justify-between gap-3"><span>{currentQ.sectionTitle} · Question {currentQuestionIdx + 1}</span><strong>{currentQ.points} marks</strong></div>
        <McqPrompt text={currentQ.text} />
        <p>{currentQ.answerMode === 'multiple' ? 'Select all correct answers.' : 'Select one answer.'}</p>
        <fieldset className="space-y-3" disabled={isSubmitting || isTerminated || timeRemaining <= 0}>
          <legend className="sr-only">Answer options</legend>
          {currentQ.options.map((option) => <label key={option.id} className="flex gap-3 items-start border border-stone-400/40 rounded-lg p-4 cursor-pointer">
            <input type={currentQ.answerMode === 'single' ? 'radio' : 'checkbox'} name={`mcq-${qId}`} checked={(mcqAnswers[qId] || []).includes(option.id)} onChange={() => {
              const selected = mcqAnswersRef.current[qId] || [];
              saveMcqAnswer(qId, currentQ.answerMode === 'single' ? [option.id] : selected.includes(option.id) ? selected.filter((value) => value !== option.id) : [...selected, option.id]);
            }} /><span className="whitespace-pre-wrap">{option.text}</span>
          </label>)}
          <button type="button" className="btn-secondary btn-sm" onClick={() => saveMcqAnswer(qId, [])}>Clear answer</button>
        </fieldset>
        <div role="status">{mcqSaveStatus[qId] === 'saving' ? 'Saving answer…' : mcqSaveStatus[qId] === 'error' ? 'Answer could not be saved.' : mcqAnswers[qId] ? 'Answer saved' : 'Unanswered'}
          {mcqSaveStatus[qId] === 'error' && <button type="button" className="btn-secondary btn-sm ml-2" disabled={isSubmitting || isTerminated || timeRemaining <= 0} onClick={() => saveMcqAnswer(qId, mcqAnswersRef.current[qId] || [])}>Retry save</button>}
        </div>
        {hasNextQuestion && <button type="button" className="btn-primary btn-sm" onClick={() => setCurrentQuestionIdx((index) => index + 1)}>Next question</button>}
      </div></main> : <>
      {/* Main Dual Workspace Pane */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Pane: Problem Description (Protected against copying) */}
        <div
          className="w-full md:w-[45%] h-full overflow-y-auto p-6 border-r border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] space-y-6 select-none"
          onCopy={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toast.error('Copying problem statements is disabled during the assessment.', {
              id: 'exam-no-q-copy',
            });
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase font-ibm-mono ${
                  currentQ.difficulty === 'Easy'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                    : currentQ.difficulty === 'Medium'
                    ? 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400'
                }`}
              >
                {currentQ.difficulty}
              </span>
              <span className="text-xs font-ibm-mono text-stone-500">
                Points: {currentQ.points} pts
              </span>
            </div>

            <h1 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              {currentQuestionIdx + 1}. {currentQ.title}
            </h1>
          </div>

          <div className="prose prose-sm dark:prose-invert max-w-none text-stone-700 dark:text-stone-300 font-ibm-sans leading-relaxed whitespace-pre-line">
            {currentQ.description}
          </div>

          {currentQ.inputFormat && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Input Format
              </h3>
              <p className="text-xs text-stone-700 dark:text-stone-300 bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] font-ibm-mono whitespace-pre-line">
                {currentQ.inputFormat}
              </p>
            </div>
          )}

          {currentQ.outputFormat && (
            <div className="space-y-1.5">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Output Format
              </h3>
              <p className="text-xs text-stone-700 dark:text-stone-300 bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] font-ibm-mono whitespace-pre-line">
                {currentQ.outputFormat}
              </p>
            </div>
          )}

          {currentQ.examples?.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-stone-400 uppercase tracking-wider font-ibm-mono">
                Sample Test Cases
              </h3>
              {currentQ.examples.map((ex, i) => (
                <div
                  key={i}
                  className="bg-[#fbfaf7] dark:bg-[#1c1917] p-3.5 rounded-xl border border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs font-ibm-mono"
                >
                  <div className="font-bold text-stone-600 dark:text-stone-400">Example {i + 1}</div>
                  <div>
                    <span className="text-stone-400 block text-[10px]">Input:</span>
                    <pre className="text-stone-800 dark:text-stone-200 bg-white dark:bg-[#141210] p-2 rounded mt-0.5 border border-[#e0dbce]/60 dark:border-stone-800 overflow-x-auto">
                      {ex.input}
                    </pre>
                  </div>
                  <div>
                    <span className="text-stone-400 block text-[10px]">Expected Output:</span>
                    <pre className="text-stone-800 dark:text-stone-200 bg-white dark:bg-[#141210] p-2 rounded mt-0.5 border border-[#e0dbce]/60 dark:border-stone-800 overflow-x-auto">
                      {ex.output}
                    </pre>
                  </div>
                  {ex.explanation && (
                    <p className="text-[11px] text-stone-500 font-ibm-sans pt-1">
                      <strong>Explanation:</strong> {ex.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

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

        {/* Right Pane: Editor & 3-Button Runner */}
        <div className="w-full md:w-[55%] h-full flex flex-col bg-white dark:bg-[#141210] overflow-hidden">
          {/* Sub-header: Language selector, Clipboard controls, Run & Submit Code */}
          <div className="min-h-11 bg-[#f6f4ee] dark:bg-[#1c1917] border-b border-[#e0dbce] dark:border-[#292524] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={currentLang}
                onChange={(e) => handleLanguageSwitch(e.target.value)}
                className="bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 text-xs rounded px-2 py-1 outline-none cursor-pointer font-ibm-mono"
              >
                <option value="java">Java (OpenJDK 21)</option>
                <option value="python">Python 3.12</option>
                <option value="cpp">C++ (GCC 14)</option>
              </select>

              {confirmResetQId === qId ? (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const template =
                        currentQ.starterCode?.[currentLang] || DEFAULT_STARTER_CODE[currentLang] || '';
                      handleCodeChange(template, currentLang, qId);
                      setConfirmResetQId(null);
                      toast.success('Code reset to starter template.');
                    }}
                    className="px-2 py-0.5 rounded bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetQId(null)}
                    className="px-2 py-0.5 rounded bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[11px] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmResetQId(qId)}
                  className="btn-secondary btn-sm py-1 px-2 text-[11px] flex items-center gap-1 cursor-pointer text-stone-600 dark:text-stone-300"
                  title="Reset current editor to starter template"
                >
                  <RotateCcw size={11} />
                  <span>Reset</span>
                </button>
              )}

              {/* Editor Clipboard Tools */}
              <div className="flex items-center gap-1 border-l border-[#e0dbce] dark:border-stone-700 pl-2">
                <button
                  type="button"
                  onClick={handleCopyEditorSelection}
                  className="btn-secondary btn-sm py-1 px-2 text-[11px] flex items-center gap-1 cursor-pointer"
                  title="Copy selected code (or full file) to paste into any editor"
                >
                  <Copy size={11} />
                  <span className="hidden sm:inline">Copy</span>
                </button>
                <button
                  type="button"
                  onClick={handlePasteFromExamClipboard}
                  className="btn-secondary btn-sm py-1 px-2 text-[11px] flex items-center gap-1 cursor-pointer"
                  title="Paste copied code at cursor"
                >
                  <ClipboardPaste size={11} />
                  <span className="hidden sm:inline">Paste</span>
                </button>
              </div>
            </div>

            {/* 1st & 2nd Primary Actions: Run (sample) & Submit Code (all test cases) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setConsoleOpenByQ((prev) => ({ ...prev, [qId]: !prev[qId] }))
                }
                className="btn-secondary btn-sm py-1 px-2.5 text-[11px] flex items-center gap-1 cursor-pointer font-ibm-mono"
              >
                <Terminal size={12} />
                <span>{isCurrentConsoleOpen ? 'Hide Output' : 'Output'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleRunSample(false)}
                disabled={Boolean(currentRunning)}
                className="btn-secondary btn-sm py-1 px-3 text-xs flex items-center gap-1.5 cursor-pointer font-semibold"
                title="Run against visible sample test cases"
              >
                <Play size={12} className={currentRunning === 'run' ? 'animate-spin' : ''} />
                <span>{currentRunning === 'run' ? 'Running...' : 'Run'}</span>
              </button>

              <button
                type="button"
                onClick={handleSubmitQuestionCode}
                disabled={Boolean(currentRunning)}
                className="py-1 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                title="Evaluate against all sample and hidden test cases"
              >
                <UploadCloud size={13} className={currentRunning === 'submit' ? 'animate-pulse' : ''} />
                <span>{currentRunning === 'submit' ? 'Evaluating...' : 'Submit Code'}</span>
              </button>
            </div>
          </div>

          {/* Monaco Editor (Ctrl+C/V disabled; use Copy & Paste buttons for safe internal exam clipboard) */}
          <div
            className="flex-1 relative overflow-hidden"
            onCopy={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onCut={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onPaste={(e) => {
              e.preventDefault();
              e.stopPropagation();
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
              onChange={(val) => handleCodeChange(val, undefined, qId)}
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

          {/* Per-Question Bottom Console Drawer (Sample Run + Submit Code Results) */}
          {isCurrentConsoleOpen && (
            <div className="h-56 overflow-hidden border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee] dark:bg-[#141210] flex flex-col flex-shrink-0 animate-slide-up">
              <ConsoleResizeHandle />
              <div className="shrink-0 flex-wrap px-4 py-1.5 border-b border-[#e0dbce] dark:border-[#292524] flex items-center justify-between text-xs font-ibm-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConsoleTabByQ((prev) => ({ ...prev, [qId]: 'custom' }))}
                    className={`px-2.5 py-0.5 rounded font-semibold cursor-pointer ${
                      currentConsoleTab === 'custom'
                        ? 'bg-white dark:bg-[#1c1917] text-stone-900 dark:text-stone-100 border border-[#e0dbce] dark:border-[#292524]'
                        : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                    }`}
                  >
                    Testcases ({getCasesForQuestion(currentQ).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsoleTabByQ((prev) => ({ ...prev, [qId]: 'run' }))}
                    className={`px-2.5 py-0.5 rounded font-semibold cursor-pointer ${
                      currentConsoleTab === 'run'
                        ? 'bg-white dark:bg-[#1c1917] text-stone-900 dark:text-stone-100 border border-[#e0dbce] dark:border-[#292524]'
                        : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                    }`}
                  >
                    Sample Run Result
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsoleTabByQ((prev) => ({ ...prev, [qId]: 'submit' }))}
                    className={`px-2.5 py-0.5 rounded font-semibold cursor-pointer flex items-center gap-1.5 ${
                      currentConsoleTab === 'submit'
                        ? 'bg-white dark:bg-[#1c1917] text-stone-900 dark:text-stone-100 border border-[#e0dbce] dark:border-[#292524]'
                        : 'text-stone-500 hover:text-stone-800 dark:hover:text-stone-200'
                    }`}
                  >
                    <span>Submit Code Result</span>
                    {currentSubmitResult && (
                      <span
                        className={`text-[10px] px-1.5 rounded-full ${
                          currentSubmitResult.allPassed
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {currentSubmitResult.passedTests}/{currentSubmitResult.totalTests}
                      </span>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  {currentSubmitResult?.allPassed && hasNextQuestion && (
                    <button
                      type="button"
                      onClick={() => setCurrentQuestionIdx((i) => i + 1)}
                      className="px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Next Question</span>
                      <ChevronRight size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setConsoleOpenByQ((prev) => ({ ...prev, [qId]: false }))
                    }
                    className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                  >
                    ✕ Close
                  </button>
                </div>
              </div>

              <div className="flex-1 p-3 overflow-y-auto font-ibm-mono text-xs">
                {currentConsoleTab === 'custom' ? (
                  <div className="space-y-3">
                    <TestCasePanel
                      cases={getCasesForQuestion(currentQ)}
                      onChange={(next) => setCustomCasesByQ((prev) => ({ ...prev, [qId]: next }))}
                      focusRequest={caseFocusByQ[qId] || null}
                      disabled={Boolean(currentRunning)}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <button type="button" className="btn-primary btn-sm" disabled={Boolean(currentRunning)} onClick={() => handleRunSample(true)}>
                        {currentRunning === 'custom' ? 'Running…' : 'Run test cases'}
                      </button>
                      <span className="text-stone-500 font-ibm-sans">These runs do not affect your score.</span>
                    </div>
                    {customResultsByQ[qId] && <TestCaseRunResults result={customResultsByQ[qId]} />}
                  </div>
                ) : currentRunning ? (
                  <div className="text-stone-500 flex items-center gap-2 py-4">
                    <div className="spinner w-4 h-4" />
                    {currentRunning === 'run'
                      ? `Running Q${currentQuestionIdx + 1} against sample test cases...`
                      : `Evaluating Q${currentQuestionIdx + 1} against all sample & hidden test cases...`}
                  </div>
                ) : currentConsoleTab === 'submit' ? (
                  currentSubmitResult ? (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold px-2.5 py-0.5 rounded text-[11px] border ${
                              currentSubmitResult.allPassed
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                                : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                            }`}
                          >
                            {currentSubmitResult.allPassed
                              ? `ALL ${currentSubmitResult.totalTests} TEST CASES PASSED`
                              : `${currentSubmitResult.passedTests} / ${currentSubmitResult.totalTests} TEST CASES PASSED`}
                          </span>
                          {currentSubmitResult.score !== undefined && (
                            <span className="text-amber-700 dark:text-amber-400 font-bold">
                              Score: {currentSubmitResult.score} / {currentSubmitResult.maxQuestionPoints || currentQ.points} pts
                            </span>
                          )}
                        </div>
                        {!currentSubmitResult.allPassed && (
                          <span className="text-[11px] text-stone-500">
                            Fix your code and click &quot;Submit Code&quot; again.
                          </span>
                        )}
                      </div>

                      {!currentSubmitResult.allPassed && (
                        <FailedTestCaseCard
                          failed={currentSubmitResult.firstFailedTest}
                          totalTests={currentSubmitResult.totalTests}
                          onAddTestCase={(tc) => handleAddTestCase(currentQ, tc)}
                        />
                      )}

                      {!currentSubmitResult.firstFailedTest && currentSubmitResult.errorMessage && (
                        <pre className="bg-red-50 dark:bg-red-950/40 p-2 rounded border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 whitespace-pre-wrap text-[11px]">
                          {currentSubmitResult.errorMessage}
                        </pre>
                      )}

                    </div>
                  ) : (
                    <span className="text-stone-400">
                      Click &quot;Submit Code&quot; to evaluate your solution for Q{currentQuestionIdx + 1} against all sample and hidden test cases.
                    </span>
                  )
                ) : currentRunResult ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-stone-500">Verdict:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                          currentRunResult.status === 'accepted'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800'
                            : currentRunResult.status === 'wrong_answer'
                            ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-300 dark:border-rose-800'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800'
                        }`}
                      >
                        {currentRunResult.status === 'accepted'
                          ? `ACCEPTED (${currentRunResult.passedTests ?? 1}/${currentRunResult.totalTests ?? 1} Sample Tests)`
                          : `${currentRunResult.status?.replace(/_/g, ' ')?.toUpperCase()} (${currentRunResult.passedTests ?? 0}/${currentRunResult.totalTests ?? 1} Passed)`}
                      </span>
                    </div>

                    {Array.isArray(currentRunResult.testResults) &&
                      currentRunResult.testResults.length > 0 && (
                        <div className="space-y-2">
                          {currentRunResult.testResults.map((tc) => (
                            <div
                              key={tc.testCaseIndex}
                              className="p-2.5 rounded-lg border border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#1c1917] space-y-1.5"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-stone-700 dark:text-stone-300">
                                  Sample Case #{tc.testCaseIndex}
                                </span>
                                <span
                                  className={`font-bold ${
                                    tc.passed
                                      ? 'text-emerald-600 dark:text-emerald-400'
                                      : 'text-rose-600 dark:text-rose-400'
                                  }`}
                                >
                                  {tc.passed ? 'Passed' : tc.error || 'Failed'}
                                </span>
                              </div>
                              {tc.expectedOutput !== undefined && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                  <div>
                                    <span className="text-stone-400 block text-[10px]">Expected Output:</span>
                                    <pre className="bg-[#f6f4ee] dark:bg-[#141210] p-1.5 rounded text-emerald-700 dark:text-emerald-400 text-[11px] whitespace-pre-wrap">
                                      {tc.expectedOutput || '(empty)'}
                                    </pre>
                                  </div>
                                  <div>
                                    <span className="text-stone-400 block text-[10px]">Your Output:</span>
                                    <pre
                                      className={`p-1.5 rounded text-[11px] whitespace-pre-wrap ${
                                        tc.passed
                                          ? 'bg-[#f6f4ee] dark:bg-[#141210] text-emerald-700 dark:text-emerald-400'
                                          : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400'
                                      }`}
                                    >
                                      {tc.actualOutput !== undefined ? tc.actualOutput : '(empty)'}
                                    </pre>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                    {currentRunResult.compile_output && (
                      <div>
                        <span className="text-red-500 block text-[10px]">Compiler Errors:</span>
                        <pre className="bg-red-50 dark:bg-red-950/40 p-2 rounded border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 whitespace-pre-wrap">
                          {currentRunResult.compile_output}
                        </pre>
                      </div>
                    )}

                    {currentRunResult.stderr && !currentRunResult.compile_output && (
                      <div>
                        <span className="text-amber-500 block text-[10px]">Runtime Error / Trace:</span>
                        <pre className="bg-amber-50 dark:bg-amber-950/40 p-2 rounded border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400 whitespace-pre-wrap">
                          {currentRunResult.stderr}
                        </pre>
                      </div>
                    )}
                  </div>
                ) : (
                  <span className="text-stone-400">
                    Click &quot;Run&quot; to test against sample cases for Q{currentQuestionIdx + 1}, or &quot;Submit Code&quot; to run all test cases.
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      </>}
      {/* Proctoring Fullscreen Blocking Overlay (when forceFullscreen is active) */}
      {sessionData?.proctoringConfig?.forceFullscreen !== false &&
        !isFullscreen &&
        !activeViolation?.isTerminated &&
        !isTerminated &&
        !submittedOverview && (
          <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in font-ibm-sans">
            <div className="card max-w-md w-full bg-white dark:bg-[#141210] border-2 border-amber-600 dark:border-amber-500 text-center p-7 space-y-4 shadow-2xl">
              <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
                <Maximize2 size={30} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                  Fullscreen Mode Required
                </h2>
                <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5 leading-relaxed">
                  Please remain in fullscreen during the assessment. Current strikes:{' '}
                  <strong>
                    {warnings} / {sessionData?.maxWarnings ?? 2}
                  </strong>
                </p>
                {fullscreenCountdown !== null && (
                  <div className="mt-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs font-ibm-mono text-amber-900 dark:text-amber-300 space-y-1">
                    <div className="font-bold flex items-center justify-center gap-1.5">
                      <Clock size={14} className="text-rose-600 dark:text-rose-400 animate-pulse" />
                      <span>
                        Return to fullscreen within{' '}
                        <span className="text-rose-600 dark:text-rose-400 text-sm font-extrabold">
                          {fullscreenCountdown}s
                        </span>{' '}
                        for no strike
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-800/90 dark:text-amber-300/80">
                      Or stay out of fullscreen if you choose to leave — a warning strike will be recorded when the timer reaches 0.
                    </p>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={requestFullscreen}
                className="btn-primary btn-lg w-full font-bold cursor-pointer flex items-center justify-center gap-2"
              >
                <Maximize2 size={16} /> Re-enter Fullscreen & Continue
              </button>
            </div>
          </div>
        )}

      {/* Proctoring Warning Modal (Strikes 1..maxWarnings) */}
      {activeViolation && !activeViolation.isTerminated && !isTerminated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full bg-white dark:bg-[#141210] border-2 border-red-500 text-center p-6 space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800">
              <ShieldAlert size={28} />
            </div>
            <div>
              <span className="text-xs font-ibm-mono font-bold text-red-600 uppercase tracking-widest block mb-1">
                PROCTORING WARNING
              </span>
              <h3 className="text-lg font-extrabold text-stone-900 dark:text-stone-100">
                Warning Strike {activeViolation.strike} of {sessionData?.maxWarnings ?? 2}
              </h3>
              <p className="text-xs text-stone-600 dark:text-stone-300 mt-2 leading-relaxed">
                {activeViolation.message}
              </p>
            </div>
            <button
              type="button"
              onClick={dismissViolation}
              className="btn-danger btn-md w-full font-bold cursor-pointer flex items-center justify-center gap-2"
            >
              <Maximize2 size={15} /> Return to Assessment
            </button>
          </div>
        </div>
      )}

      {/* Proctoring Termination Overlay */}
      {(activeViolation?.isTerminated || isTerminated) && !submittedOverview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-lg animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full bg-white dark:bg-[#141210] border-2 border-red-600 text-center p-7 space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-full mx-auto flex items-center justify-center bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-800">
              <ShieldAlert size={32} />
            </div>
            <h2 className="text-xl font-extrabold text-stone-900 dark:text-stone-100">
              Exam Terminated & Auto-Submitted
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              You exceeded the maximum allowed proctoring strikes ({warnings}). Your solutions are being evaluated and saved.
            </p>
            {isSubmitting ? (
              <div className="py-2 text-xs font-ibm-mono text-stone-400 flex items-center justify-center gap-2">
                <div className="spinner w-4 h-4 border-t-red-600" />
                Evaluating & saving assessment...
              </div>
            ) : (
              <button
                type="button"
                onClick={() => executeFinalSubmit('proctoring_limit_reached')}
                className="btn-danger btn-md w-full font-bold cursor-pointer"
              >
                Confirm & View Results
              </button>
            )}
          </div>
        </div>
      )}

      {/* Assessment Submission Confirmation Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-fade-in font-ibm-sans">
          <div className="card max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-800 flex items-center justify-center flex-shrink-0">
                <Send size={18} />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Submit Complete Assessment?
                </h3>
                <p className="text-xs text-stone-500">
                  Final evaluation across all {sessionData.questions.length} questions.
                </p>
              </div>
            </div>

            {sessionData.sections?.length > 0 && <div className="space-y-2 text-sm">
              {sessionData.sections.map((section) => {
                const questions = sessionData.questions.filter((question) => question.sectionId === section.id);
                const unanswered = questions.filter((question) => question.type === 'mcq'
                  ? !mcqAnswers[question._id]?.length
                  : !(codes[question._id] || '').trim() || codes[question._id] === (question.starterCode?.[normalizeLang(languages[question._id])] || DEFAULT_STARTER_CODE[normalizeLang(languages[question._id])] || '')).length;
                return <p key={section.id}>{section.title}: {unanswered} unanswered of {questions.length}</p>;
              })}
            </div>}
            <div className="bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs font-ibm-mono">
              {sessionData.questions.map((q, idx) => {
                const sub = submitResultsByQ[q._id];
                const hasCode = q.type === 'mcq' ? Boolean(mcqAnswers[q._id]?.length) : (codes[q._id] || '').trim().length > 0;
                return (
                  <div key={q._id} className="flex items-center justify-between gap-2">
                    <span className="text-stone-700 dark:text-stone-300 truncate">
                      Q{idx + 1}: {q.title}
                    </span>
                    <span
                      className={`font-semibold shrink-0 ${
                        sub?.allPassed
                          ? 'text-emerald-600'
                          : sub
                          ? 'text-amber-600'
                          : hasCode
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-stone-400'
                      }`}
                    >
                      {q.type === 'mcq' ? (hasCode ? 'Answered' : 'Unanswered') : sub?.allPassed
                        ? 'All Passed'
                        : sub
                        ? `${sub.passedTests}/${sub.totalTests} Passed`
                        : hasCode
                        ? 'Draft Ready'
                        : 'Empty'}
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
                {isSubmitting ? 'Submitting Assessment...' : 'Yes, Submit Assessment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentExamWorkspacePage;
