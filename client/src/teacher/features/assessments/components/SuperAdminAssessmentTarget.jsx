import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import api from '@/shared/services/api';

export default function SuperAdminAssessmentTarget({ children }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [params] = useSearchParams();
  const [initialCode] = useState(() => params.get('college') || localStorage.getItem('collegeCode') || '');
  const [organizations, setOrganizations] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [kind, setKind] = useState('college');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const all = [];
      for (let page = 1, totalPages = 1; page <= totalPages; page++) {
        const { data } = await api.get('/platform/colleges', { params: { page, limit: 100 } });
        if (cancelled) return;
        all.push(...data.data.colleges.filter((college) => ['active', 'trial'].includes(college.status)));
        totalPages = data.data.pagination.totalPages;
      }
      setOrganizations(all);
      const selected = all.find((college) => college.code === initialCode || college.slug === initialCode || college._id === initialCode);
      if (selected) { setKind(selected.kind || 'college'); setSelectedId(selected._id); localStorage.setItem('collegeCode', selected.code); }
    })().catch(() => { if (!cancelled) setError('Could not load assessment destinations. Refresh to retry.'); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [initialCode]);
  const selected = organizations.find((college) => college._id === selectedId);
  return <div className="space-y-5">
    <section className="card space-y-4">
      <h2 className="font-bold">Who can see this assessment?</h2>
      <p className="text-sm text-stone-500">Choose one destination. Only eligible students in that Micro Hub or college will see the assessment.</p>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {loading ? <p>Loading destinations…</p> : <div className="grid sm:grid-cols-2 gap-4">
        <label>Assessment audience<select aria-label="Assessment audience" className="input mt-1" value={kind} disabled={Boolean(id)} onChange={(event) => { setKind(event.target.value); setSelectedId(''); }}>
          <option value="college">College assessment</option><option value="micro_hub">Micro Hub assessment</option>
        </select></label>
        <label>{kind === 'micro_hub' ? 'Micro Hub' : 'College'}<select aria-label="Assessment destination" className="input mt-1" value={selectedId} disabled={Boolean(id) && Boolean(selected)} onChange={(event) => {
          const college = organizations.find((item) => item._id === event.target.value);
          if (!college) { setSelectedId(''); return; }
          localStorage.setItem('collegeCode', college.code);
          const next = new URLSearchParams(params); next.set('college', college.code);
          navigate({ search: `?${next}` }, { replace: true }); setSelectedId(college._id);
        }}><option value="">Choose a destination</option>{organizations.filter((college) => (college.kind || 'college') === kind).map((college) => <option value={college._id} key={college._id}>{college.name}</option>)}</select></label>
      </div>}
      {selected && <p className="text-sm">Visible to: <strong>{selected.name}</strong>. Department and batch filters below can narrow this audience.</p>}
    </section>
    {selected && <div key={selected._id}>{children(selected)}</div>}
  </div>;
}
