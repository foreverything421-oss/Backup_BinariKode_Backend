import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Building2, X } from 'lucide-react';

const KEY = 'companyQuestionsAnnouncement:v1:';

// One-time notice per user and browser. Shown only on safe landing pages, never inside exams or the code workspace.
export default function CompanyQuestionsAnnouncement({ user }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const storageKey = KEY + (user?._id || user?.id || '');
  const read = () => { try { return localStorage.getItem(storageKey) === '1'; } catch { return true; } };
  const [dismissed, setDismissed] = useState(read);
  const onSafePage = pathname === '/student' || pathname === '/student/' || pathname.startsWith('/student/questions');
  if (dismissed || !onSafePage || !(user?._id || user?.id)) return null;

  const close = (goToQuestions) => {
    try { localStorage.setItem(storageKey, '1'); } catch { /* storage unavailable */ }
    setDismissed(true);
    if (goToQuestions) navigate('/student/questions');
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="company-announce-title">
      <div className="relative w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-6 shadow-xl">
        <button type="button" onClick={() => close(false)} aria-label="Close" className="absolute right-3 top-3 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100">
          <X className="h-4 w-4" />
        </button>
        <div className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400">
          <Building2 className="h-5 w-5" />
        </div>
        <h2 id="company-announce-title" className="text-lg font-semibold text-stone-900 dark:text-stone-100">Company questions are here</h2>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
          Browse practice problems reported for companies like Google, Amazon, TCS, Atlassian and more. Filter All Problems by company,
          and pick target companies in your Learning Path to get them prioritised.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => close(false)} className="rounded-md px-3 py-2 text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800">Later</button>
          <button type="button" onClick={() => close(true)} className="rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">Explore problems</button>
        </div>
      </div>
    </div>
  );
}
