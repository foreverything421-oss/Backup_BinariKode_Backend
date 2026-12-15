import { useState } from 'react';

const Logo = ({ company }) => {
  const [failed, setFailed] = useState(false);
  const localPath = /^\/company-logos\/[a-z0-9-]+\.(?:svg|webp|png)$/.test(company.logoPath || '') ? company.logoPath : null;
  return localPath && !failed ? (
    <img src={localPath} alt="" onError={() => setFailed(true)} className="h-5 w-5 rounded bg-white p-0.5 object-contain" loading="lazy" />
  ) : (
    <span aria-hidden="true" className="h-5 w-5 rounded bg-stone-200 dark:bg-stone-700 text-[9px] font-bold text-stone-700 dark:text-stone-200 grid place-items-center">
      {company.name?.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()}
    </span>
  );
};

export default function CompanyMarks({ companies = [], maxVisible = 3 }) {
  if (!companies.length) return null;
  const shown = companies.slice(0, maxVisible);
  return <div className="flex items-center gap-1 flex-wrap" aria-label="Reported company associations">
    {shown.map(company => <span key={company.slug} title={`${company.name} · reported historical association`}
      className="inline-flex items-center gap-1 rounded border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 px-1 py-0.5 text-[10px] text-stone-700 dark:text-stone-200">
      <Logo company={company} /><span className="max-w-24 truncate">{company.name}</span>
    </span>)}
    {companies.length > maxVisible && <span title={companies.slice(maxVisible).map(c => c.name).join(', ')}
      className="text-[10px] text-stone-500 dark:text-stone-400">+{companies.length - maxVisible} more</span>}
  </div>;
}
