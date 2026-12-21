import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { learningService } from '@/student/services/learningService';

// Renders ``` fenced code inside question text as code blocks (everything else stays plain text).
export const FencedText = ({ text }) => (
  <div className="space-y-2">{String(text || '').split(/```[a-zA-Z0-9+]*\n?/).map((part, i) => i % 2
    ? <pre key={i} className="p-3 rounded bg-stone-900 text-stone-100 text-xs overflow-x-auto"><code>{part.replace(/\n$/, '')}</code></pre>
    : part.trim() && <p key={i} className="text-sm whitespace-pre-wrap text-stone-900 dark:text-stone-100">{part.trim()}</p>)}</div>
);
const LANG_LABEL = { python: 'Python', java: 'Java', cpp: 'C++', c: 'C', pseudocode: 'Pseudocode' };
const unwrap = (res) => res?.data?.data ?? res?.data ?? res;

// Lesson list (grouped by level) and lesson reader. Lessons are plain theory: no tests, no answers.
export const LessonList = () => {
  const [lessons, setLessons] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { learningService.listLessons().then((r) => setLessons(unwrap(r).lessons || [])).catch(() => setError('Lessons are not available right now.')); }, []);
  const byLevel = useMemo(() => (lessons || []).reduce((m, l) => { (m[l.level] = m[l.level] || []).push(l); return m; }, {}), [lessons]);
  if (error) return <p className="text-sm text-stone-500 p-4">{error}</p>;
  if (!lessons) return <p className="text-sm text-stone-500 p-4">Loading lessons…</p>;
  if (!lessons.length) return <p className="text-sm text-stone-500 p-4">No lessons have been published yet.</p>;
  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">Lessons</h1>
      {['beginner', 'intermediate', 'advanced'].filter((lv) => byLevel[lv]).map((lv) => (
        <section key={lv} className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">{lv}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {byLevel[lv].map((l) => (
              <li key={l.lessonId}><Link to={`/student/learning/lessons/${l.lessonId}`} className="card block p-3 border border-stone-300 dark:border-[#292524] hover:border-amber-500">
                <div className="font-semibold text-sm text-stone-900 dark:text-stone-100">{l.title}</div>
                <div className="text-xs text-stone-500 mt-1 line-clamp-2">{l.summary}</div>
              </Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

export const LessonReader = () => {
  const { lessonId } = useParams();
  const [lessonState, setLessonState] = useState(null);
  const [error, setError] = useState('');
  const [lang, setLang] = useState(null);   // null until the student's preferred language is known; they can still switch tabs
  useEffect(() => { learningService.getState().then((r) => setLang(unwrap(r)?.preferredLanguage || 'python')).catch(() => setLang('python')); }, []);
  useEffect(() => {
    let cancelled = false;
    learningService.getLesson(lessonId)
      .then((r) => { if (!cancelled) setLessonState({ id: lessonId, data: unwrap(r) }); })
      .catch(() => { if (!cancelled) setError('This lesson could not be loaded.'); });
    return () => { cancelled = true; };
  }, [lessonId]);
  const lesson = lessonState?.id === lessonId ? lessonState.data : null;
  if (error) return <p className="text-sm text-stone-500 p-4">{error} <Link className="underline" to="/student/learning/lessons">Back to lessons</Link></p>;
  if (!lesson) return <p className="text-sm text-stone-500 p-4">Loading lesson…</p>;
  const langs = [...new Set((lesson.examples || []).map((e) => e.language))];
  // lessons have no C example: C students get C++ (closest) and then pseudocode before falling back to the first tab
  const pref = lang === 'c' ? ['c', 'cpp', 'pseudocode'] : [lang, 'pseudocode'];
  const active = pref.find((l) => l && langs.includes(l)) || langs[0];
  return (
    <article className="max-w-3xl mx-auto p-4 space-y-5">
      <Link to="/student/learning/lessons" className="text-xs underline text-stone-500">← All lessons</Link>
      <header>
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-100">{lesson.title}</h1>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">{lesson.summary}</p>
      </header>
      {(lesson.sections || []).map((s) => (
        <section key={s.heading}><h2 className="font-semibold text-stone-900 dark:text-stone-100">{s.heading}</h2><p className="text-sm text-stone-700 dark:text-stone-300 mt-1 whitespace-pre-line">{s.body}</p></section>
      ))}
      {langs.length > 0 && (
        <section className="space-y-2">
          <div className="flex gap-1">{langs.map((l) => <button key={l} type="button" onClick={() => setLang(l)} className={`px-3 py-1 text-xs rounded border ${l === active ? 'bg-amber-500 text-black border-amber-500' : 'border-stone-400 dark:border-stone-700'}`}>{LANG_LABEL[l] || l}</button>)}</div>
          {(lesson.examples || []).filter((e) => e.language === active).map((e) => (
            <div key={e.title + e.language}><h3 className="text-sm font-semibold">{e.title}</h3><pre className="mt-1 p-3 rounded bg-stone-900 text-stone-100 text-xs overflow-x-auto"><code>{e.code}</code></pre>{e.explanation && <p className="text-xs text-stone-500 mt-1">{e.explanation}</p>}</div>
          ))}
        </section>
      )}
      {(lesson.commonMistakes || []).length > 0 && (
        <section><h2 className="font-semibold">Common mistakes</h2><ul className="list-disc pl-5 text-sm text-stone-700 dark:text-stone-300 space-y-1 mt-1">{lesson.commonMistakes.map((m) => <li key={m}>{m}</li>)}</ul></section>
      )}
      <Link to={`/student/learning/practice-mcq?topicId=${encodeURIComponent(lesson.topicId)}`} className="btn btn-primary inline-block text-sm">Practise this topic with MCQs</Link>
    </article>
  );
};

// Practice MCQs: answers are checked by the server; the correct option is revealed only after answering.
export const PracticeMcqPage = () => {
  const [params] = useSearchParams();
  const topicId = params.get('topicId') || '';
  const [questionsState, setQuestionsState] = useState(null);
  const [picked, setPicked] = useState({});
  const [result, setResult] = useState({});
  const [error, setError] = useState('');
  const [pl, setPl] = useState('');   // '' = the student's preferred language (server decides); otherwise an explicit choice
  const queryKey = `${topicId}:${pl}`;
  useEffect(() => {
    let cancelled = false;
    learningService.listPracticeMcqs(topicId, pl || undefined)
      .then((r) => { if (!cancelled) setQuestionsState({ key: queryKey, items: unwrap(r).questions || [] }); })
      .catch(() => { if (!cancelled) setError('Practice questions are not available right now.'); });
    return () => { cancelled = true; };
  }, [topicId, pl, queryKey]);
  const questions = questionsState?.key === queryKey ? questionsState.items : null;
  const check = async (q) => {
    try { const r = unwrap(await learningService.answerPracticeMcq(q.id, picked[q.id] || [], pl || undefined)); setResult((m) => ({ ...m, [q.id]: r })); } catch { setError('Could not check that answer.'); }
  };
  const toggle = (q, id) => setPicked((m) => { const cur = m[q.id] || []; return { ...m, [q.id]: q.multipleCorrect ? (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]) : [id] }; });
  if (error) return <p className="text-sm text-stone-500 p-4">{error}</p>;
  if (!questions) return <p className="text-sm text-stone-500 p-4">Loading practice questions…</p>;
  if (!questions.length) return <p className="text-sm text-stone-500 p-4">No practice questions are available for this topic yet. <Link className="underline" to="/student/learning/lessons">Back to lessons</Link></p>;
  return (
    <div className="max-w-3xl mx-auto p-4 space-y-5">
      <Link to="/student/learning/lessons" className="text-xs underline text-stone-500">← Lessons</Link>
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900 dark:text-stone-100">Practice questions</h1>
        <label className="text-xs text-stone-500 flex items-center gap-1">Code shown in
          <select value={pl} onChange={(e) => { setPl(e.target.value); setResult({}); setPicked({}); }} className="border border-stone-400 dark:border-stone-700 rounded px-1 py-0.5 bg-transparent">
            <option value="">My language</option><option value="pseudocode">Pseudocode</option><option value="python">Python</option><option value="java">Java</option><option value="cpp">C++</option><option value="c">C</option>
          </select></label>
      </div>
      {questions.map((q, i) => {
        const res = result[q.id];
        return (
          <section key={q.id} className="card p-4 space-y-3 border border-stone-300 dark:border-[#292524]">
            <div className="text-xs text-stone-500">Question {i + 1} · {q.difficulty}</div>
            <FencedText text={q.prompt} />
            <div className="space-y-1">
              {q.options.map((o) => {
                const isCorrect = res?.correctOptionIds.includes(o.id), isPicked = (picked[q.id] || []).includes(o.id);
                return <label key={o.id} className={`flex items-start gap-2 text-sm p-2 rounded border ${res ? (isCorrect ? 'border-emerald-500' : isPicked ? 'border-red-500' : 'border-transparent') : 'border-stone-300 dark:border-stone-700'}`}>
                  <input type={q.multipleCorrect ? 'checkbox' : 'radio'} name={q.id} disabled={Boolean(res)} checked={isPicked} onChange={() => toggle(q, o.id)} />
                  <span><strong>{o.id}.</strong> {o.text}</span></label>;
              })}
            </div>
            {!res && <button type="button" className="btn btn-primary text-sm" disabled={!(picked[q.id] || []).length} onClick={() => check(q)}>Check answer</button>}
            {res && <p className={`text-sm ${res.correct ? 'text-emerald-600' : 'text-red-600'}`}>{res.correct ? 'Correct.' : `Not quite — correct answer: ${res.correctOptionIds.join(', ')}.`} <span className="text-stone-600 dark:text-stone-400">{res.explanation}</span></p>}
          </section>
        );
      })}
    </div>
  );
};
