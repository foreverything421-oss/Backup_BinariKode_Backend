import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/auth/hooks/useAuth';
import api from '@/shared/services/api';
import QuestionFormPage from '@/teacher/features/question-management/pages/QuestionFormPage';
import toast from 'react-hot-toast';

const questionService = {
  getQuestion: id => api.get(`/platform/questions/${id}`),
  updateQuestion: (id, data) => api.patch(`/platform/questions/${id}`, data),
};
export function PlatformQuestionForm() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  if (user?.role !== 'super_admin') return <p>Super admin access required.</p>;
  return <QuestionFormPage basePath="/admin/questions" questionService={{ ...questionService,
    createQuestion: data => api.post('/platform/questions', { ...data, collegeId: params.get('collegeId') }),
  }} />;
}
export default function PlatformQuestionsPage() {
  const { user } = useAuth();
  const [colleges, setColleges] = useState([]);
  const [params, setParams] = useSearchParams();
  const collegeId = params.get('collegeId') || '';
  const setCollegeId = (value) => {
    const next = new URLSearchParams(params);
    if (value) next.set('collegeId', value); else next.delete('collegeId');
    setParams(next, { replace: true });
  };
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (user?.role !== 'super_admin') return;
    let cancelled = false;
    (async () => {
      const all = [];
      for (let page = 1, totalPages = 1; page <= totalPages; page++) {
        const { data } = await api.get('/platform/colleges', { params: { page, limit: 100 } });
        if (cancelled) return;
        all.push(...data.data.colleges);
        totalPages = data.data.pagination.totalPages;
      }
      setColleges(all);
    })().catch(() => { if (!cancelled) toast.error('Could not load colleges.'); });
    return () => { cancelled = true; };
  }, [user?.role]);
  useEffect(() => {
    if (user?.role !== 'super_admin') return;
    let cancelled = false;
    setResult(null); setError(false);
    const timer = setTimeout(() => api.get('/platform/questions', { params: { collegeId: collegeId || undefined, search, page, limit: 25 } })
      .then(({ data }) => { if (!cancelled) setResult(data.data); })
      .catch(() => { if (!cancelled) setError(true); }), 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [collegeId, search, page, revision, user?.role]);
  if (user?.role !== 'super_admin') return <p>Super admin access required.</p>;
  const remove = async id => {
    if (!window.confirm('Delete this question? Questions with submissions will be archived.')) return;
    try { await api.delete(`/platform/questions/${id}`); setRevision(n => n + 1); toast.success('Question removed or archived.'); }
    catch { toast.error('Could not remove question.'); }
  };
  return <div className="space-y-4">
    <h2 className="text-2xl font-bold">Platform questions</h2>
    <div className="flex flex-wrap gap-3">
      <select aria-label="College" className="input max-w-xs" value={collegeId} onChange={e => { setCollegeId(e.target.value); setPage(1); }}>
        <option value="">All colleges</option>{colleges.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      <input className="input max-w-sm" placeholder="Search questions" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      {collegeId ? <Link className="btn-primary" to={`/admin/questions/new?collegeId=${collegeId}`}>Add question</Link> : <span className="text-sm self-center">Select a college to add a question.</span>}
    </div>
    {error ? <button className="btn-secondary" onClick={() => setRevision(n => n + 1)}>Loading failed — retry</button> : !result ? <p>Loading questions…</p> : <>
      {result.questions.length === 0 && <p>No questions found.</p>}
      {result.questions.map(q => <div key={q._id} className="card p-4 flex items-center justify-between gap-3">
        <div><p className="font-semibold">{q.title}</p><p className="text-xs">{q.difficulty} · {q.status} · {colleges.find(c => c._id === q.collegeId)?.name || q.collegeId}</p></div>
        <div className="flex gap-2"><Link className="btn-secondary btn-sm" to={`/admin/questions/${q._id}/edit`}>Edit</Link><button className="btn-secondary btn-sm" onClick={() => remove(q._id)}>Delete</button></div>
      </div>)}
      <div className="flex justify-between"><button className="btn-secondary" disabled={page === 1} onClick={() => setPage(n => n - 1)}>Previous</button><span>Page {page} · {result.pagination.total} questions</span><button className="btn-secondary" disabled={page >= result.pagination.totalPages} onClick={() => setPage(n => n + 1)}>Next</button></div>
    </>}
  </div>;
}
