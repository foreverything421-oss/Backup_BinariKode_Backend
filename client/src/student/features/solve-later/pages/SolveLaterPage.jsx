import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, RefreshCw } from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import { studentService } from '@/student/services/studentService';
import { useSolveLater } from '../hooks/useSolveLater';

export default function SolveLaterPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState(null);
  const requestKey = `${user?.collegeId}:${user?._id}:${page}:${revision}`;
  const loading = snapshot?.key !== requestKey;
  const result = !loading ? snapshot.result : null;
  const error = !loading && snapshot.error;
  const { pending, toggle } = useSolveLater([]);
  useEffect(() => {
    let cancelled = false;
    studentService.getSavedQuestions({ page, limit: 25 }).then(({ data }) => {
      if (cancelled) return;
      if (page > data.data.pagination.totalPages) setPage(data.data.pagination.totalPages);
      else setSnapshot({ key: requestKey, result: data.data, error: false });
    }).catch(() => { if (!cancelled) setSnapshot({ key: requestKey, result: null, error: true }); });
    return () => { cancelled = true; };
  }, [page, requestKey]);
  const remove = async id => {
    if (await toggle(id, true)) setRevision(n => n + 1);
  };
  return (
    <div className="space-y-6 font-ibm-sans">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><Bookmark size={24} /> Solve later</h2>
          <p className="text-sm text-stone-500 mt-1">Your saved questions, ready when you are.</p>
        </div>
        <button className="btn-secondary btn-sm" disabled={loading} onClick={() => setRevision(n => n + 1)}><RefreshCw size={14} /> Refresh</button>
      </div>
      {loading ? <p role="status">Loading saved questions…</p> : error ? (
        <div className="card p-6" role="alert">Could not load saved questions. <button className="btn-secondary btn-sm" onClick={() => setRevision(n => n + 1)}>Retry</button></div>
      ) : result?.questions.length ? (
        <>
          <ul className="space-y-3">
            {result.questions.map(question => (
              <li key={question.questionId} className="card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div><Link className="font-semibold hover:underline" to={`/student/questions/${question.questionId}`}>{question.title}</Link>
                  <p className="text-xs text-stone-500 capitalize mt-1">{question.difficulty} · Saved {new Date(question.savedAt).toLocaleDateString()}</p></div>
                <div className="flex gap-2">
                  <Link className="btn-primary btn-sm" to={`/student/workspace/${question.questionId}`}>Solve now</Link>
                  <button className="btn-secondary btn-sm" disabled={pending[question.questionId]} onClick={() => remove(question.questionId)} aria-label={`Remove ${question.title} from Solve later`}>{pending[question.questionId] ? 'Removing…' : 'Remove'}</button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3">
            <button className="btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(n => n - 1)}>Previous</button>
            <span className="text-sm">Page {page} of {result.pagination.totalPages} · {result.pagination.total} saved</span>
            <button className="btn-secondary btn-sm" disabled={page >= result.pagination.totalPages} onClick={() => setPage(n => n + 1)}>Next</button>
          </div>
        </>
      ) : <div className="card p-8 text-center"><Bookmark className="mx-auto mb-3" /><p>No saved questions yet.</p><p className="text-sm text-stone-500 mt-2">Mark a question as Solve later in your submissions to find it here.</p><Link className="btn-primary btn-sm mt-4" to="/student/submissions">View my submissions</Link></div>}
    </div>
  );
}
