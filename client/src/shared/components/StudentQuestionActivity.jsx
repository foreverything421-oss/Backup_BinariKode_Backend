import { useEffect, useState } from 'react';

const dateTime = (value) => value ? new Date(value).toLocaleString() : '—';
const verdict = (value) => (value || 'unknown').replace(/_/g, ' ');

export default function StudentQuestionActivity({ userId, fetchActivity }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetchActivity(userId, { page, limit: 20 }).then(({ data: response }) => {
      if (!cancelled) {
        setData(response.data);
        setError('');
      }
    }).catch((err) => {
      if (!cancelled) setError(err.message || 'Could not load question activity.');
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId, fetchActivity, page, retry]);

  const refresh = () => {
    setLoading(true);
    setError('');
    setRetry((value) => value + 1);
  };

  return <section className="space-y-4" aria-label="Question activity">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-bold">Question activity</h4><p className="text-xs text-stone-500">Recorded coding submissions across practice and assessments. A question is solved after any accepted submission.</p></div><button type="button" className="btn-secondary btn-sm" disabled={loading} onClick={refresh}>Refresh question activity</button></div>
    {error ? <div role="alert" className="text-sm text-red-600">{error} <button className="btn-secondary btn-sm" onClick={refresh}>Retry activity</button></div>
      : loading ? <p role="status" className="text-sm text-stone-500">Loading question activity…</p> : data && <>
        <div className="grid grid-cols-3 gap-3">
          {[['Questions attempted', data.summary.attemptedCount], ['Questions solved', data.summary.solvedCount], ['Total submissions', data.summary.submissionCount]].map(([label, count]) => <div className="rounded-lg border border-stone-300/30 p-3" key={label}><p className="text-xs text-stone-500">{label}</p><strong className="text-xl">{count}</strong></div>)}
        </div>
        <div className="overflow-x-auto rounded-lg border border-stone-300/30">
          <table className="w-full text-sm text-left"><thead><tr className="border-b border-stone-300/30"><th className="p-3">Question</th><th className="p-3">Progress</th><th className="p-3">Attempts</th><th className="p-3">Latest result</th><th className="p-3">Last attempted</th></tr></thead>
            <tbody>{data.questions.map((question) => <tr key={question.questionId} className="border-b border-stone-300/20"><td className="p-3"><p className="font-semibold">{question.title}</p><p className="text-xs text-stone-500">{question.difficulty || '—'}</p></td><td className="p-3">{question.solved ? 'Solved' : 'Attempted'}</td><td className="p-3">{question.attempts}</td><td className="p-3 capitalize">{verdict(question.latestStatus)}<p className="text-xs text-stone-500">{question.latestLanguage}</p></td><td className="p-3 text-xs">{dateTime(question.lastAttemptAt)}</td></tr>)}</tbody>
          </table>
          {!data.questions.length && <p className="p-4 text-sm text-stone-500">No recorded question attempts.</p>}
        </div>
        {data.pagination.totalPages > 1 && <div className="flex items-center justify-between gap-2 text-xs"><button className="btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Previous questions</button><span>Page {page} of {data.pagination.totalPages}</span><button className="btn-secondary btn-sm" disabled={page >= data.pagination.totalPages} onClick={() => setPage((value) => value + 1)}>Next questions</button></div>}
        <h5 className="text-sm font-bold">Recent submissions (latest 20)</h5>
        <div className="space-y-2">{data.recentSubmissions.map((submission) => <div key={submission._id} className="rounded-lg border border-stone-300/30 p-3 flex flex-wrap justify-between gap-2 text-xs"><div><strong>{submission.title}</strong><p className="mt-1 capitalize">{verdict(submission.status)} · {submission.language}{submission.totalTests > 0 ? ` · ${submission.passedTests || 0}/${submission.totalTests} tests passed` : ''}</p></div><time dateTime={submission.createdAt}>{dateTime(submission.createdAt)}</time></div>)}</div>
      </>}
  </section>;
}
