import { useState } from 'react';
import { MAX_TEST_CASES } from './testCaseUtils';
import { Plus, X, CheckCircle2, XCircle, CirclePlus } from 'lucide-react';

const tabClass = (active) =>
  `px-2.5 py-1 rounded-md text-xs font-ibm-mono border transition-colors ${
    active
      ? 'bg-white dark:bg-[#1c1917] border-amber-600/60 text-amber-800 dark:text-amber-400 font-bold'
      : 'border-transparent text-stone-500 dark:text-stone-400 hover:bg-stone-200/60 dark:hover:bg-stone-800/60'
  }`;

const fieldClass =
  'w-full bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-lg p-2 text-stone-900 dark:text-stone-100 font-ibm-mono text-xs outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-500/20';

/**
 * LeetCode-style "Testcase" editor: tabs per case, each with stdin and an optional expected output.
 * `focusRequest` ({ index }) lets the parent jump to a case, e.g. one just added from a failed submission;
 * pass a new object each time so the same index can be focused again.
 */
export default function TestCasePanel({ cases, onChange, focusRequest = null, disabled = false }) {
  const [active, setActive] = useState(focusRequest?.index ?? 0);
  const [seenFocus, setSeenFocus] = useState(focusRequest);
  if (focusRequest !== seenFocus) {
    setSeenFocus(focusRequest);
    if (focusRequest) setActive(focusRequest.index);
  }

  const current = Math.min(active, Math.max(0, cases.length - 1));
  const tc = cases[current];

  const update = (field, value) => onChange(cases.map((c, i) => (i === current ? { ...c, [field]: value } : c)));
  const remove = (index) => {
    const next = cases.filter((_, i) => i !== index);
    onChange(next.length ? next : [{ input: '', expectedOutput: '' }]);
    setActive((a) => Math.max(0, a >= index ? a - 1 : a));
  };
  const add = () => {
    if (cases.length >= MAX_TEST_CASES) return;
    onChange([...cases, { input: tc?.input || '', expectedOutput: '' }]);
    setActive(cases.length);
  };

  return (
    <div className="space-y-2 font-ibm-sans">
      <div className="flex flex-wrap items-center gap-1.5">
        {cases.map((_, i) => (
          <span key={i} className="inline-flex items-center">
            <button type="button" className={tabClass(i === current)} onClick={() => setActive(i)}>
              Case {i + 1}
            </button>
            {cases.length > 1 && (
              <button
                type="button"
                aria-label={`Remove case ${i + 1}`}
                disabled={disabled}
                onClick={() => remove(i)}
                className="ml-0.5 p-0.5 rounded text-stone-400 hover:text-rose-600 cursor-pointer"
              >
                <X size={12} />
              </button>
            )}
          </span>
        ))}
        {cases.length < MAX_TEST_CASES && (
          <button
            type="button"
            aria-label="Add test case"
            disabled={disabled}
            onClick={add}
            className="p-1 rounded-md text-stone-500 hover:text-amber-700 hover:bg-stone-200/60 dark:hover:bg-stone-800/60 cursor-pointer"
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {tc && (
        <div className="grid gap-2 md:grid-cols-2">
          <label className="block">
            <span className="text-stone-600 dark:text-stone-400 text-[11px] font-medium">Input (stdin)</span>
            <textarea
              rows={4}
              maxLength={65536}
              disabled={disabled}
              value={tc.input}
              onChange={(e) => update('input', e.target.value)}
              placeholder="Values fed to standard input..."
              className={fieldClass}
            />
          </label>
          <label className="block">
            <span className="text-stone-600 dark:text-stone-400 text-[11px] font-medium">Expected output (optional)</span>
            <textarea
              rows={4}
              maxLength={65536}
              disabled={disabled}
              value={tc.expectedOutput}
              onChange={(e) => update('expectedOutput', e.target.value)}
              placeholder="Leave empty to just see your output"
              className={fieldClass}
            />
          </label>
        </div>
      )}
    </div>
  );
}

const Block = ({ label, value, tone = 'neutral' }) => {
  const tones = {
    neutral: 'border-[#e0dbce] dark:border-[#292524] text-stone-800 dark:text-stone-200',
    good: 'border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300',
    bad: 'border-rose-200 dark:border-rose-900/40 text-rose-800 dark:text-rose-300',
  };
  return (
    <div>
      <span className="text-stone-500 dark:text-stone-400 font-medium block mb-1 text-[11px]">{label}</span>
      <pre className={`bg-white dark:bg-[#141210] p-2 rounded border whitespace-pre-wrap break-words font-ibm-mono text-xs max-h-48 overflow-auto ${tones[tone]}`}>
        {value}
      </pre>
    </div>
  );
};

/** Per-case results of a Run over the student's own test cases (response `mode: 'testcases'`). */
export function TestCaseRunResults({ result }) {
  const results = result?.testResults || [];
  const firstBadIndex = () => Math.max(0, results.findIndex((r) => r.passed === false));
  const [active, setActive] = useState(firstBadIndex);
  const [seenResult, setSeenResult] = useState(result);
  if (result !== seenResult) {
    // New run: jump to the first failing case
    setSeenResult(result);
    setActive(firstBadIndex());
  }

  if (!result) return null;
  if (result.status === 'compile_error') {
    return <Block label="Compilation Error" value={result.compile_output || result.stderr || 'Compilation failed'} tone="bad" />;
  }
  const r = results[Math.min(active, results.length - 1)];
  const label = result.checkedTests
    ? `${result.passedTests} / ${result.checkedTests} cases passed`
    : 'Ran without expected outputs';

  return (
    <div className="space-y-2 font-ibm-sans">
      <div className="flex items-center justify-between">
        <span className={`text-sm font-bold uppercase font-ibm-mono ${result.status === 'accepted' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
          {result.status === 'accepted' ? (result.checkedTests ? 'Accepted' : 'Finished') : result.status.replace(/_/g, ' ')}
        </span>
        <span className="text-xs font-ibm-mono text-stone-600 dark:text-stone-300">{label}</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {results.map((t, i) => (
          <button key={t.testCaseIndex} type="button" className={tabClass(i === active)} onClick={() => setActive(i)}>
            <span className="inline-flex items-center gap-1">
              {t.passed === true && <CheckCircle2 size={12} className="text-emerald-600" />}
              {t.passed === false && <XCircle size={12} className="text-rose-600" />}
              Case {t.testCaseIndex}
            </span>
          </button>
        ))}
      </div>
      {r && (
        <div className="space-y-2">
          <Block label="Input" value={r.input || '(empty)'} />
          <Block label="Your Output" value={r.actualOutput || '(no output)'} tone={r.passed === false ? 'bad' : r.passed ? 'good' : 'neutral'} />
          {r.expectedOutput !== null && r.expectedOutput !== undefined && <Block label="Expected Output" value={r.expectedOutput} tone="good" />}
          {r.error && r.status !== 'wrong_answer' && <Block label="Error" value={r.error} tone="bad" />}
        </div>
      )}
    </div>
  );
}

/**
 * Details of the first failing test case of a submission, with "Add as test case" so the student can
 * reproduce it with Run. Hidden cases that the server did not reveal only show their number.
 */
export function FailedTestCaseCard({ failed, totalTests, onAddTestCase }) {
  if (!failed) return null;
  const hasData = failed.input !== undefined;
  const canAdd = hasData && !failed.truncated && typeof onAddTestCase === 'function';

  return (
    <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-lg p-3 space-y-2 font-ibm-sans">
      <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-rose-800 dark:text-rose-300 text-xs">
        <span>
          Failed on test case {failed.testCaseIndex}
          {totalTests ? ` of ${totalTests}` : ''} {failed.isHidden ? '(hidden)' : ''}
        </span>
        <span className="text-[11px] uppercase font-ibm-mono">{failed.error && failed.status !== 'runtime_error' && failed.status !== 'compile_error' ? failed.error : (failed.status || 'failed').replace(/_/g, ' ')}</span>
      </div>

      {hasData ? (
        <>
          <Block label="Input" value={failed.input || '(empty)'} />
          {failed.expectedOutput !== undefined && <Block label="Expected Output" value={failed.expectedOutput} tone="good" />}
          {failed.actualOutput !== undefined && <Block label="Your Output" value={failed.actualOutput || '(no output)'} tone="bad" />}
          {failed.error && !['Wrong Answer', 'Time Limit Exceeded'].includes(failed.error) && <Block label="Error" value={failed.error} tone="bad" />}
          {failed.truncated && (
            <p className="text-[11px] text-stone-500">This test case is too large to show in full, so it can&apos;t be added to your test cases.</p>
          )}
          {canAdd && (
            <button
              type="button"
              onClick={() => onAddTestCase({ input: failed.input, expectedOutput: failed.expectedOutput ?? '' })}
              className="btn-secondary btn-sm py-1 px-3 text-xs inline-flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <CirclePlus size={13} /> Add as test case
            </button>
          )}
        </>
      ) : (
        failed.status !== 'compile_error' && (
          <p className="text-xs text-stone-600 dark:text-stone-400">The details of this hidden test case are not shown for this assessment.</p>
        )
      )}
      {failed.status === 'compile_error' && failed.error && !hasData && <Block label="Compiler output" value={failed.error} tone="bad" />}
    </div>
  );
}
