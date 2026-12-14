import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { teacherService } from '@/teacher/services/teacherService';

export default function GlobalQuestionBankPage() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    teacherService.getGlobalQuestionBank({ page, limit: 25 }).then(response => {
      if (active) setData(response.data.data);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [page]);
  return <div className="space-y-4">
    <div className="flex justify-between items-center"><h2 className="text-2xl font-bold">Global Question Bank</h2>
      <Link className="btn-secondary" to="/teacher/questions">Institution Questions</Link></div>
    <p className="text-sm text-stone-500">Shared questions are read-only. Select them directly when creating an assessment.</p>
    {error && <p>Could not load global questions.</p>}
    {!data && !error && <p>Loading questions…</p>}
    {data?.questions.map(question => <div key={question.masterQuestionId} className="card p-4 flex justify-between">
      <span>{question.title} · {question.difficulty} · v{question.version}</span><span className="text-sm">Read-only</span>
    </div>)}
    {data && <div className="flex justify-between"><button className="btn-secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page} · {data.pagination.total} questions</span><button className="btn-secondary" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button></div>}
  </div>;
}
