import { useState, useEffect } from 'react';
import ConsoleResizeHandle from '@/shared/components/ConsoleResizeHandle';
import TestCasePanel, { TestCaseRunResults, FailedTestCaseCard } from '@/shared/components/TestCasePanel';
import { casesFromExamples, addCase, MAX_TEST_CASES } from '@/shared/components/testCaseUtils';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  ArrowLeft, Play, Send, CheckCircle2, AlertCircle,
  XCircle, ChevronUp, ChevronDown, RotateCcw, Terminal,
  Sun, Moon
} from 'lucide-react';
import { studentService } from '@/student/services/studentService';
import { useTheme } from '@/shared/context/ThemeContext';
import { LogoBadge } from '@/shared/components/Logo';
import toast from 'react-hot-toast';

const CodingWorkspacePage = () => {
  const { id } = useParams();
  const { isDark, toggleTheme } = useTheme();
  const [question, setQuestion] = useState(null);
  const [loading, setLoading] = useState(true);

  // Editor states
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState('');
  const [fontSize] = useState(14);
  // LeetCode-style test case list (persisted per question in this browser)
  const [testCases, setTestCases] = useState([{ input: '', expectedOutput: '' }]);
  const [caseFocus, setCaseFocus] = useState(null);

  // Execution states
  const [activeTab, setActiveTab] = useState('problem'); // problem | submissions
  const [bottomTab, setBottomTab] = useState('run'); // run | submit | custom
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [submissionsHistory, setSubmissionsHistory] = useState([]);
  const [isConsoleOpen, setIsConsoleOpen] = useState(true);

  // Per-language starter fallback templates
  const getStarterForLanguage = (q, lang) => {
    const templates = {
      java: `public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}`,
      cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
      python: `def main():\n    # Write your solution here\n    pass\n\nif __name__ == "__main__":\n    main()`,
    };
    return q?.starterCode?.[lang] || templates[lang] || '';
  };

  // Preserve per-language edits locally while practicing
  const [codeByLang, setCodeByLang] = useState({});

  // Load question once per id
  useEffect(() => {
    const fetchQuestion = async () => {
      setLoading(true);
      try {
        const res = await studentService.getQuestion(id);
        const q = res.data.data.question;
        setQuestion(q);
        setSubmissionsHistory(res.data.data.submissions || []);

        const initialCode = getStarterForLanguage(q, 'java');
        setLanguage('java');
        setCode(initialCode);
        setCodeByLang({ java: initialCode });

        let saved = null;
        try {
          saved = JSON.parse(localStorage.getItem(`testcases:${id}`) || 'null');
        } catch { /* ignore corrupt storage */ }
        const initialCases = Array.isArray(saved) && saved.length ? saved.slice(0, MAX_TEST_CASES) : casesFromExamples(q.examples);
        setTestCases(initialCases.length ? initialCases : [{ input: '', expectedOutput: '' }]);
      } catch (err) {
        toast.error('Failed to load coding challenge.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestion();
  }, [id]);

  // Handle language switch seamlessly without re-fetching or losing code
  const handleLanguageChange = (newLang) => {
    const updatedMap = { ...codeByLang, [language]: code };
    setCodeByLang(updatedMap);
    const nextCode =
      updatedMap[newLang] !== undefined
        ? updatedMap[newLang]
        : getStarterForLanguage(question, newLang);
    setLanguage(newLang);
    setCode(nextCode);
  };

  // Reset starter code smoothly without native window.confirm
  const handleResetCode = () => {
    const template = getStarterForLanguage(question, language);
    setCode(template);
    setCodeByLang((prev) => ({ ...prev, [language]: template }));
    toast.success(`Reset ${language.toUpperCase()} editor to starter template.`);
  };

  // Run custom input
  const updateTestCases = (next) => {
    setTestCases(next);
    try {
      localStorage.setItem(`testcases:${id}`, JSON.stringify(next));
    } catch { /* storage full or disabled */ }
  };

  // "Add as test case" from a failed submission: append it, open the Testcase tab and focus it
  const handleAddTestCase = (testCase) => {
    const added = addCase(testCases, testCase);
    if (!added) {
      toast.error(`You can keep at most ${MAX_TEST_CASES} test cases. Remove one first.`);
      return;
    }
    updateTestCases(added.cases);
    setCaseFocus({ index: added.index });
    setBottomTab('custom');
    setIsConsoleOpen(true);
    toast.success(`Added as Case ${added.index + 1}. Click Run to test it.`);
  };

  const handleRun = async () => {
    if (!code.trim()) {
      toast.error('Please write some code before running.');
      return;
    }
    setRunning(true);
    setRunResult(null);
    setBottomTab('run');
    setIsConsoleOpen(true);

    try {
      const res = await studentService.runCode(id, {
        sourceCode: code,
        language,
        testCases,
      });
      const data = res.data.data;
      setRunResult(data);
      if (data.status === 'compile_error') {
        toast.error('Compilation Error');
      } else if (data.status === 'accepted') {
        toast.success(data.checkedTests ? `All ${data.checkedTests} checked cases passed` : 'Execution completed');
      } else {
        toast.error(data.status.replace(/_/g, ' '));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Execution failed.');
    } finally {
      setRunning(false);
    }
  };

  // Submit code for grading
  const handleSubmit = async () => {
    if (!code.trim()) {
      toast.error('Please write some code before submitting.');
      return;
    }
    setSubmitting(true);
    setSubmissionResult(null);
    setBottomTab('submit');
    setIsConsoleOpen(true);

    try {
      const res = await studentService.submitCode(id, {
        sourceCode: code,
        language,
      });
      const data = res.data.data;
      setSubmissionResult(data);

      if (data.status === 'accepted') {
        toast.success(`Accepted! All ${data.totalTests} tests passed! 🎉`);
      } else if (data.status === 'wrong_answer') {
        toast.error(`Wrong Answer (${data.passedTests}/${data.totalTests} passed)`);
      } else {
        toast.error(`Evaluation: ${data.status}`);
      }

      // Refresh history
      const histRes = await studentService.getMySubmissionsForQuestion(id);
      setSubmissionsHistory(histRes.data.data.submissions || []);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center text-stone-500 dark:text-stone-400 font-ibm-sans">
        <div className="text-center">
          <div className="spinner w-8 h-8 mx-auto mb-2 border-stone-300 dark:border-stone-700 border-t-amber-600 dark:border-t-amber-500" />
          <p className="text-sm font-medium">Initializing code workspace...</p>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="h-screen bg-[#f6f4ee] dark:bg-[#09090b] flex items-center justify-center text-stone-600 dark:text-stone-300 p-4 font-ibm-sans">
        <div className="card max-w-md w-full text-center bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-sm p-6">
          <h2 className="text-stone-900 dark:text-stone-100 font-bold text-lg">Challenge not found</h2>
          <Link to="/student/questions" className="btn-primary mt-4 inline-flex">
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 font-ibm-sans overflow-hidden transition-colors duration-150">
      {/* Top Workspace Navbar */}
      <header className="h-14 bg-white dark:bg-[#141210] border-b border-[#e0dbce] dark:border-[#292524] px-4 flex items-center justify-between flex-shrink-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            to={`/student/questions/${question._id}`}
            className="p-1.5 rounded-lg text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
            title="Back to problem details"
          >
            <ArrowLeft size={18} />
          </Link>
          <LogoBadge size={26} />
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold text-stone-900 dark:text-stone-100 max-w-xs sm:max-w-md truncate">
              {question.title}
            </h1>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                question.difficulty === 'Easy'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50'
              }`}
            >
              {question.difficulty}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Theme Switcher Button */}
          <button
            onClick={toggleTheme}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
          </button>

          {/* Language selector */}
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-[#f6f4ee] dark:bg-[#1c1917] border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 text-xs rounded-lg px-2.5 py-1.5 outline-none cursor-pointer focus:border-amber-600 font-ibm-sans"
          >
            <option value="java">Java (OpenJDK 21)</option>
            <option value="python">Python 3.12</option>
            <option value="cpp">C++ (GCC 14)</option>
          </select>

          {/* Reset button */}
          <button
            onClick={handleResetCode}
            className="p-1.5 text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 rounded hover:bg-stone-100 dark:hover:bg-[#1c1917] transition-colors"
            title="Reset code template"
          >
            <RotateCcw size={15} />
          </button>

          {/* Run Code */}
          <button
            disabled={running || submitting}
            onClick={handleRun}
            className="btn-secondary btn-sm"
          >
            <Play size={13} className={running ? 'animate-spin' : ''} />
            {running ? 'Running...' : 'Run Code'}
          </button>

          {/* Submit Code */}
          <button
            disabled={running || submitting}
            onClick={handleSubmit}
            className="btn-primary btn-sm bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm border border-emerald-700"
          >
            <Send size={13} className={submitting ? 'animate-spin' : ''} />
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </header>

      {/* Main Split-Pane Workspace */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Pane: Question Description / Past Submissions */}
        <div className="w-full md:w-[45%] h-full border-r border-[#e0dbce] dark:border-[#292524] flex flex-col bg-[#faf8f4] dark:bg-[#0c0a09] overflow-hidden">
          {/* Left Tabs Header */}
          <div className="flex items-center border-b border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] px-4 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('problem')}
              className={`py-3 px-3 border-b-2 transition-colors ${
                activeTab === 'problem'
                  ? 'border-amber-600 dark:border-amber-500 text-stone-900 dark:text-stone-100 font-bold'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              Problem Description
            </button>
            <button
              onClick={() => setActiveTab('submissions')}
              className={`py-3 px-3 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'submissions'
                  ? 'border-amber-600 dark:border-amber-500 text-stone-900 dark:text-stone-100 font-bold'
                  : 'border-transparent text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              My Submissions
              {submissionsHistory.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 border border-[#e0dbce] dark:border-stone-700 text-[10px] text-stone-600 dark:text-stone-400 font-ibm-mono">
                  {submissionsHistory.length}
                </span>
              )}
            </button>
          </div>

          {/* Left Content Area */}
          <div className="flex-1 overflow-y-auto p-5 space-y-6 text-sm">
            {activeTab === 'problem' ? (
              <>
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider font-ibm-mono">
                    Description
                  </h3>
                  <div className="text-stone-800 dark:text-stone-300 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap font-ibm-sans">
                    {question.description}
                  </div>
                </div>

                {(question.inputFormat || question.outputFormat) && (
                  <div className="space-y-3 bg-white dark:bg-[#141210] p-3.5 rounded-xl border border-[#e0dbce] dark:border-[#292524] text-xs shadow-sm">
                    {question.inputFormat && (
                      <div>
                        <span className="font-semibold text-stone-900 dark:text-stone-100 block mb-1">Input Format:</span>
                        <p className="text-stone-600 dark:text-stone-400 whitespace-pre-wrap">{question.inputFormat}</p>
                      </div>
                    )}
                    {question.outputFormat && (
                      <div className="pt-2 border-t border-[#e0dbce] dark:border-[#292524]">
                        <span className="font-semibold text-stone-900 dark:text-stone-100 block mb-1">Output Format:</span>
                        <p className="text-stone-600 dark:text-stone-400 whitespace-pre-wrap">{question.outputFormat}</p>
                      </div>
                    )}
                  </div>
                )}

                {question.constraints?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider font-ibm-mono">
                      Constraints
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-xs font-ibm-mono text-stone-700 dark:text-stone-300 bg-white dark:bg-[#141210] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524]">
                      {question.constraints.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {question.examples?.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider font-ibm-mono">
                      Examples
                    </h3>
                    {question.examples.map((ex, idx) => (
                      <div key={idx} className="bg-white dark:bg-[#141210] p-3.5 rounded-xl border border-[#e0dbce] dark:border-[#292524] space-y-2 text-xs shadow-sm">
                        <span className="font-bold text-amber-700 dark:text-amber-400 uppercase font-ibm-mono text-[11px]">Example {idx + 1}</span>
                        <div>
                          <span className="text-stone-500 dark:text-stone-400 font-semibold block mb-0.5">Input:</span>
                          <pre className="bg-[#f6f4ee] dark:bg-[#1c1917] p-2 rounded text-stone-800 dark:text-stone-200 font-ibm-mono whitespace-pre-wrap border border-[#e0dbce] dark:border-[#292524]">
                            {ex.input}
                          </pre>
                        </div>
                        <div>
                          <span className="text-stone-500 dark:text-stone-400 font-semibold block mb-0.5">Output:</span>
                          <pre className="bg-[#f6f4ee] dark:bg-[#1c1917] p-2 rounded text-stone-800 dark:text-stone-200 font-ibm-mono whitespace-pre-wrap border border-[#e0dbce] dark:border-[#292524]">
                            {ex.output}
                          </pre>
                        </div>
                        {ex.explanation && (
                          <p className="text-stone-600 dark:text-stone-400 text-[11px] pt-1 border-t border-[#e0dbce] dark:border-[#292524]">
                            <strong className="text-stone-800 dark:text-stone-200">Explanation: </strong>{ex.explanation}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              /* Past Submissions Tab */
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-stone-400 dark:text-stone-500 uppercase tracking-wider font-ibm-mono">
                  Submission History
                </h3>
                {submissionsHistory.length === 0 ? (
                  <p className="text-stone-500 dark:text-stone-400 text-xs py-6 text-center">
                    No submissions made yet for this question.
                  </p>
                ) : (
                  submissionsHistory.map((sub) => (
                    <div
                      key={sub._id}
                      className="p-3 bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl space-y-1.5 text-xs shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-semibold inline-flex items-center gap-1 font-ibm-mono text-xs ${
                            sub.status === 'accepted' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {sub.status === 'accepted' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                          {sub.status.toUpperCase()}
                        </span>
                        <span className="text-stone-400 dark:text-stone-500 font-ibm-mono text-[10px]">
                          {new Date(sub.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-stone-600 dark:text-stone-400">
                        <span>Language: {sub.language}</span>
                        {sub.evaluation && (
                          <span className="font-ibm-mono font-medium text-stone-800 dark:text-stone-200">
                            {sub.evaluation.passedTests}/{sub.evaluation.totalTests} Passed
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane: Code Editor + Bottom Console Drawer */}
        <div className="w-full md:w-[55%] h-full flex flex-col bg-white dark:bg-[#141210] overflow-hidden">
          {/* Monaco Editor Wrapper */}
          <div className="flex-1 relative overflow-hidden bg-white dark:bg-[#141210]">
            <Editor
              height="100%"
              language={language === 'java' ? 'java' : language === 'python' ? 'python' : 'cpp'}
              value={code}
              theme={isDark ? 'vs-dark' : 'vs'}
              onChange={(val) => setCode(val || '')}
              options={{
                fontSize,
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                automaticLayout: true,
                padding: { top: 12 },
                fontFamily: "'IBM Plex Mono', 'JetBrains Mono', 'Fira Code', monospace",
              }}
            />
          </div>

          {/* Bottom Console Drawer */}
          <div
            className={`border-t border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#141210] flex flex-col shrink-0 overflow-hidden ${
              isConsoleOpen ? 'h-64' : 'h-10'
            }`}
          >
            <ConsoleResizeHandle open={isConsoleOpen} />
            {/* Console Header Bar */}
            <div className="h-10 shrink-0 bg-[#faf8f4] dark:bg-[#1c1917] px-4 flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] text-xs">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => { setBottomTab('run'); setIsConsoleOpen(true); }}
                  className={`font-semibold flex items-center gap-1.5 transition-colors font-ibm-sans ${
                    bottomTab === 'run' ? 'text-amber-800 dark:text-amber-400 font-bold border-b-2 border-amber-600 dark:border-amber-500 py-2' : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 py-2'
                  }`}
                >
                  <Terminal size={14} /> Console Output
                </button>
                <button
                  onClick={() => { setBottomTab('submit'); setIsConsoleOpen(true); }}
                  className={`font-semibold flex items-center gap-1.5 transition-colors font-ibm-sans ${
                    bottomTab === 'submit' ? 'text-amber-800 dark:text-amber-400 font-bold border-b-2 border-amber-600 dark:border-amber-500 py-2' : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 py-2'
                  }`}
                >
                  <CheckCircle2 size={14} /> Evaluation Results
                </button>
                <button
                  onClick={() => { setBottomTab('custom'); setIsConsoleOpen(true); }}
                  className={`font-semibold flex items-center gap-1.5 transition-colors font-ibm-sans ${
                    bottomTab === 'custom' ? 'text-amber-800 dark:text-amber-400 font-bold border-b-2 border-amber-600 dark:border-amber-500 py-2' : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200 py-2'
                  }`}
                >
                  Testcase ({testCases.length})
                </button>
              </div>

              <button
                onClick={() => setIsConsoleOpen((p) => !p)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1 rounded hover:bg-stone-100 dark:hover:bg-[#292524] transition-colors"
                title={isConsoleOpen ? 'Collapse console' : 'Expand console'}
              >
                {isConsoleOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              </button>
            </div>

            {/* Console Content Area */}
            {isConsoleOpen && (
              <div className="flex-1 p-4 overflow-y-auto text-xs font-ibm-mono bg-[#f6f4ee] dark:bg-[#0c0a09]">
                {bottomTab === 'run' && (
                  <div>
                    {running ? (
                      <div className="text-stone-500 dark:text-stone-400 flex items-center gap-2">
                        <div className="spinner w-4 h-4 border-stone-300 dark:border-stone-700 border-t-amber-600 dark:border-t-amber-500" /> Running your code...
                      </div>
                    ) : runResult?.mode === 'testcases' ? (
                      <TestCaseRunResults result={runResult} />
                    ) : runResult ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-stone-500 dark:text-stone-400 border-b border-[#e0dbce] dark:border-[#292524] pb-2">
                          <span className="font-semibold text-stone-800 dark:text-stone-200">
                            Status: <strong className={`uppercase ${runResult.status === 'accepted' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{runResult.status?.replace(/_/g, ' ')}</strong>
                          </span>
                          {runResult.totalTests !== undefined && (
                            <span className="text-stone-700 dark:text-stone-300 font-semibold font-ibm-mono">
                              Passed: {runResult.passedTests} / {runResult.totalTests} Tests
                            </span>
                          )}
                          {runResult.executionTimeMs && (
                            <span className="font-ibm-mono text-stone-500 dark:text-stone-400">Time: {runResult.executionTimeMs}ms</span>
                          )}
                        </div>

                        {runResult.firstFailedTest && (
                          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between font-semibold text-rose-800 dark:text-rose-300">
                              <span>Failed on Test Case #{runResult.firstFailedTest.testCaseIndex} {runResult.firstFailedTest.isHidden ? '(Hidden Test)' : '(Visible Test)'}</span>
                              <span className="text-[11px] uppercase font-mono">{runResult.firstFailedTest.error || 'Wrong Answer'}</span>
                            </div>
                            {runResult.firstFailedTest.input !== undefined && (
                              <div>
                                <span className="text-stone-500 dark:text-stone-400 font-medium block mb-1">Input:</span>
                                <pre className="bg-white dark:bg-[#141210] p-2 rounded border border-rose-200 dark:border-rose-900/40 text-stone-800 dark:text-stone-200 whitespace-pre-wrap font-mono">
                                  {runResult.firstFailedTest.input || '(empty)'}
                                </pre>
                              </div>
                            )}
                            {runResult.firstFailedTest.expectedOutput !== undefined && (
                              <div>
                                <span className="text-stone-500 dark:text-stone-400 font-medium block mb-1">Expected Output:</span>
                                <pre className="bg-white dark:bg-[#141210] p-2 rounded border border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 whitespace-pre-wrap font-mono">
                                  {runResult.firstFailedTest.expectedOutput}
                                </pre>
                              </div>
                            )}
                            {runResult.firstFailedTest.actualOutput !== undefined && (
                              <div>
                                <span className="text-stone-500 dark:text-stone-400 font-medium block mb-1">Your Output:</span>
                                <pre className="bg-white dark:bg-[#141210] p-2 rounded border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300 whitespace-pre-wrap font-mono">
                                  {runResult.firstFailedTest.actualOutput || '(no output)'}
                                </pre>
                              </div>
                            )}
                          </div>
                        )}

                        {runResult.testResults && runResult.testResults.length > 0 && (
                          <div className="space-y-1.5 mt-2">
                            {runResult.testResults.map((t) => (
                              <div
                                key={t.testCaseIndex}
                                className={`p-2 rounded border flex items-center justify-between text-xs ${
                                  t.passed
                                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-400'
                                    : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/30 text-rose-800 dark:text-rose-400'
                                }`}
                              >
                                <div className="flex items-center gap-1.5">
                                  {t.passed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                                  <span>Test Case #{t.testCaseIndex} {t.isHidden ? '(Hidden)' : '(Visible)'}</span>
                                </div>
                                <span className="font-mono font-bold uppercase">{t.passed ? 'Passed' : t.error || 'Failed'}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {runResult.compile_output && (
                          <div>
                            <span className="text-amber-800 dark:text-amber-400 font-ibm-sans font-medium block mb-1">Compilation Output:</span>
                            <pre className="bg-amber-50 dark:bg-amber-950/30 p-2.5 rounded border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-400 whitespace-pre-wrap font-ibm-mono">
                              {runResult.compile_output}
                            </pre>
                          </div>
                        )}

                        {runResult.stderr && (
                          <div>
                            <span className="text-rose-700 dark:text-rose-400 font-ibm-sans font-medium block mb-1">Error Stream:</span>
                            <pre className="bg-rose-50 dark:bg-rose-950/30 p-2.5 rounded border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-400 whitespace-pre-wrap font-ibm-mono">
                              {runResult.stderr}
                            </pre>
                          </div>
                        )}

                        {!runResult.firstFailedTest && runResult.stdout && (
                          <div>
                            <span className="text-stone-500 dark:text-stone-400 font-ibm-sans font-medium block mb-1">Standard Output:</span>
                            <pre className="bg-white dark:bg-[#141210] p-2.5 rounded border border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200 whitespace-pre-wrap font-ibm-mono shadow-sm">
                              {runResult.stdout}
                            </pre>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-stone-500 dark:text-stone-400 font-ibm-sans">Click &quot;Run Code&quot; to test execution against test cases or custom input.</p>
                    )}
                  </div>
                )}

                {bottomTab === 'submit' && (
                  <div>
                    {submitting ? (
                      <div className="text-stone-500 dark:text-stone-400 flex items-center gap-2">
                        <div className="spinner w-4 h-4 border-stone-300 dark:border-stone-700 border-t-amber-600 dark:border-t-amber-500" /> Evaluating all test cases against sandbox...
                      </div>
                    ) : submissionResult ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-[#e0dbce] dark:border-[#292524] pb-2">
                          <span className={`text-sm font-bold uppercase font-ibm-mono ${
                            submissionResult.status === 'accepted' ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'
                          }`}>
                            {submissionResult.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-stone-700 dark:text-stone-300 font-semibold font-ibm-mono">
                            Passed: {submissionResult.passedTests} / {submissionResult.totalTests} Tests
                          </span>
                        </div>

                        {submissionResult.status !== 'accepted' && (
                          <FailedTestCaseCard
                            failed={submissionResult.firstFailedTest}
                            totalTests={submissionResult.totalTests}
                            onAddTestCase={handleAddTestCase}
                          />
                        )}

                        {!submissionResult.firstFailedTest && submissionResult.errorMessage && (
                          <pre className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 p-2.5 rounded text-rose-700 dark:text-rose-400 whitespace-pre-wrap font-ibm-mono">
                            {submissionResult.errorMessage}
                          </pre>
                        )}

                        {/* Test case cards */}
                        <div className="space-y-2 mt-2">
                          {submissionResult.testResults?.map((t) => (
                            <div
                              key={t.testCaseIndex}
                              className={`p-2.5 rounded-lg border shadow-sm ${
                                t.passed
                                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-400'
                                  : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-400'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  {t.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                                  <span className="font-ibm-sans">
                                    Test Case #{t.testCaseIndex} {t.isHidden ? '(Hidden Test)' : '(Visible Test)'}
                                  </span>
                                </div>
                                <span className="font-bold text-[11px] uppercase font-ibm-mono">
                                  {t.passed ? 'Passed' : t.error || 'Failed'}
                                </span>
                              </div>
                              {!t.passed && t.testCaseIndex !== submissionResult.firstFailedTest?.testCaseIndex && (t.input !== undefined || t.expectedOutput !== undefined || t.actualOutput !== undefined || t.error) && (
                                <div className="mt-2 pt-2 border-t border-rose-200/60 dark:border-rose-900/40 space-y-1.5 text-xs">
                                  {t.input !== undefined && (
                                    <div>
                                      <span className="text-stone-500 dark:text-stone-400 font-medium block">Input:</span>
                                      <pre className="bg-white dark:bg-[#141210] p-1.5 rounded border border-rose-200 dark:border-rose-900/40 text-stone-800 dark:text-stone-200 whitespace-pre-wrap font-ibm-mono">
                                        {t.input || '(empty)'}
                                      </pre>
                                    </div>
                                  )}
                                  {t.expectedOutput !== undefined && (
                                    <div>
                                      <span className="text-stone-500 dark:text-stone-400 font-medium block">Expected Output:</span>
                                      <pre className="bg-white dark:bg-[#141210] p-1.5 rounded border border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300 whitespace-pre-wrap font-ibm-mono">
                                        {t.expectedOutput}
                                      </pre>
                                    </div>
                                  )}
                                  {t.actualOutput !== undefined && (
                                    <div>
                                      <span className="text-stone-500 dark:text-stone-400 font-medium block">Your Output:</span>
                                      <pre className="bg-white dark:bg-[#141210] p-1.5 rounded border border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300 whitespace-pre-wrap font-ibm-mono">
                                        {t.actualOutput || '(no output)'}
                                      </pre>
                                    </div>
                                  )}
                                  {t.error && t.error !== 'Wrong Answer' && (
                                    <div>
                                      <span className="text-rose-600 dark:text-rose-400 font-medium block">Error:</span>
                                      <pre className="bg-rose-100/50 dark:bg-rose-950/50 p-1.5 rounded text-rose-700 dark:text-rose-300 whitespace-pre-wrap font-ibm-mono">
                                        {t.error}
                                      </pre>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-stone-500 dark:text-stone-400 font-ibm-sans">Click &quot;Submit&quot; to evaluate your code against the full test suite.</p>
                    )}
                  </div>
                )}

                {bottomTab === 'custom' && (
                  <div className="space-y-2">
                    <TestCasePanel cases={testCases} onChange={updateTestCases} focusRequest={caseFocus} disabled={running} />
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 font-ibm-sans">
                      Run executes every case above. Add an expected output to get a pass/fail verdict.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingWorkspacePage;
