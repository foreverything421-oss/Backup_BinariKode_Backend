import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '@/auth/hooks/useAuth';
import api from '@/shared/services/api';
import toast from 'react-hot-toast';

export default function GlobalQuestionsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(() => user?.role === 'super_admin');
  const sentinel = useRef(null);
  // Pages are appended as the admin scrolls; a new search starts again from page 1
  useEffect(() => {
    if (user?.role !== 'super_admin') return undefined;
    let cancelled = false;
    const timer = setTimeout(() => api.get('/platform/global-questions', { params: { page, limit: 50, search: search.trim() || undefined } })
      .then(({ data }) => { if (cancelled) return; setItems(previous => (page === 1 ? data.data.questions : [...previous, ...data.data.questions])); setPagination(data.data.pagination); })
      .catch(() => { if (!cancelled) toast.error('Could not load global questions.'); })
      .finally(() => { if (!cancelled) setLoading(false); }), page === 1 ? 250 : 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [page, search, user?.role]);
  useEffect(() => {
    const node = sentinel.current;
    if (!node || loading || !pagination || page >= pagination.totalPages) return undefined;
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setLoading(true); setPage(current => current + 1); } }, { rootMargin: '400px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [loading, pagination, page, items.length]);
  if (user?.role !== 'super_admin') return <p>Super admin access required.</p>;
  return <div className="space-y-4">
    <div className="flex items-center justify-between"><h2 className="text-2xl font-bold">Global Question Bank</h2>
      <div className="flex gap-2"><Link className="btn-secondary" to="/admin/questions">Institution Questions</Link>
        <Link className="btn-primary" to="/admin/global-questions/new">Create global question</Link></div></div>
    <input className="input w-full max-w-md" placeholder="Search by title, slug or question ID" value={search} onChange={event => { setLoading(true); setSearch(event.target.value); setPage(1); }} />
    {items.map(question => <div className="card p-4 flex justify-between items-center" key={question.masterQuestionId}>
      <div><p className="font-semibold">{question.title}</p><p className="text-xs">{question.masterQuestionId} · v{question.version} · {question.status} · {question.publicationState} · {question.accessClass} · {question.provenance?.reviewStatus || 'provenance pending'}</p>
        <p className="text-xs text-stone-500">{[question.kind, question.difficulty, question.learning?.level, question.learning?.primaryTopicId, question.learning?.pool, question.sourceType].filter(Boolean).join(' · ')}</p></div>
      <div className="flex gap-2 shrink-0">
        {question.kind !== 'mcq' && (
          <Link className="btn-primary btn-sm" to={`/student/workspace/${question.masterQuestionId}`}>Solve</Link>
        )}
        <Link className="btn-secondary btn-sm" to={`/admin/global-questions/${question.masterQuestionId}/edit`}>Manage</Link>
      </div>
    </div>)}
    {!loading && items.length === 0 && <p>No questions found.</p>}
    <div ref={sentinel} className="py-3 text-center text-sm">{loading ? 'Loading…' : pagination && `Showing ${items.length} of ${pagination.total} questions`}</div>
  </div>;
}

export function GlobalQuestionEditor() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [payload, setPayload] = useState('');
  const [version, setVersion] = useState(null);
  const [validation, setValidation] = useState([]);
  useEffect(() => {
    if (!id || user?.role !== 'super_admin') return;
    api.get(`/platform/global-questions/${id}`).then(response => {
      const question = response.data.data;
      setVersion(question.version);
      const readOnly = new Set(['_id', '__v', 'createdAt', 'updatedAt', 'publicationState', 'contentHash', 'testSuiteHash', 'aliasIds']);
      const editable = Object.fromEntries(Object.entries(question).filter(([key]) => !readOnly.has(key)));
      setPayload(JSON.stringify(editable, null, 2));
    }).catch(() => toast.error('Could not load global question.'));
    api.get(`/platform/global-questions/${id}/validation`).then(response => setValidation(response.data.data.records || [])).catch(() => {});
  }, [id, user?.role]);
  if (user?.role !== 'super_admin') return <p>Super admin access required.</p>;
  const save = async event => {
    event.preventDefault();
    try {
      const parsed = JSON.parse(payload);
      if (id) await api.patch(`/platform/global-questions/${id}`, { ...parsed, expectedVersion: version });
      else await api.post('/platform/global-questions', parsed);
      toast.success('Global question saved.'); navigate('/admin/global-questions');
    } catch (error) { toast.error(error.response?.data?.message || 'Invalid question payload or publication gate blocked the change.'); }
  };
  return <form className="space-y-4" onSubmit={save}>
    <div className="flex justify-between"><h2 className="text-2xl font-bold">{id ? 'Manage global question' : 'Create global question'}</h2>
      <Link className="btn-secondary" to="/admin/global-questions">Back to global bank</Link></div>
    <p className="text-sm">Only platform super admins can save. The server validates publication evidence and version conflicts.</p>
    <textarea className="input w-full font-mono text-xs" rows={28} aria-label="Global question JSON" value={payload}
      onChange={event => setPayload(event.target.value)} placeholder='{"masterQuestionId":"mq_example","title":"...","status":"draft"}' required />
    <button className="btn-primary" type="submit">Save global question</button>
    {id && <p className="text-sm">Validation records: {validation.length}. Current version: {version}.</p>}
  </form>;
}
