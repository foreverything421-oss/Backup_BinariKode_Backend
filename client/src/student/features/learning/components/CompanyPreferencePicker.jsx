import { useState } from 'react';
import CompanyMarks from '@/student/features/problem-catalog/components/CompanyMarks';

export default function CompanyPreferencePicker({ companies = [], selected = [], onChange }) {
  const [search, setSearch] = useState('');
  const toggle = slug => onChange(selected.includes(slug) ? selected.filter(s => s !== slug) : [...selected, slug]);
  return <div className="space-y-2">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor="target-company-search" className="text-xs font-semibold text-stone-700 dark:text-stone-200">Target companies (optional)</label>
      <span className="text-[11px] text-stone-500">{selected.length}/5 · skip anytime</span>
    </div>
    <input id="target-company-search" className="input w-full" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search companies" />
    <div className="max-h-36 overflow-auto grid grid-cols-1 sm:grid-cols-2 gap-1" role="group" aria-label="Target companies">
      {companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase())).map(c => <label key={c.slug}
        className="flex items-center gap-2 rounded-md border border-stone-200 dark:border-stone-800 p-1.5 cursor-pointer">
        <input type="checkbox" checked={selected.includes(c.slug)} disabled={!selected.includes(c.slug) && selected.length >= 5}
          onChange={() => toggle(c.slug)} />
        <CompanyMarks companies={[c]} maxVisible={1} />
      </label>)}
      {!companies.length && <p className="text-xs text-stone-500">No verified company associations are available yet.</p>}
    </div>
    <p className="text-[11px] text-stone-500">Preferences only reorder eligible practice questions. Prerequisites and mastery remain primary.</p>
  </div>;
}
