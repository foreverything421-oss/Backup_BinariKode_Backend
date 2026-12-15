import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Route, X } from 'lucide-react';
import { learningService } from '@/student/services/learningService';

const KEY = 'learningPathAnnouncement:v1:';
const COMPANY_KEY = 'companyQuestionsAnnouncement:v1:';

// One-time notice per user and browser, shown only after Learning Path is enabled for that user (server-evaluated per user).
// Waits for the company announcement to be dismissed so two dialogs never stack; never shown on exam or workspace pages.
export default function LearningPathAnnouncement({ user }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const uid = user?._id || user?.id || '';
  const storageKey = KEY + uid;
  const safeGet = (k) => { try { return localStorage.getItem(k); } catch { return '1'; } };
  const [dismissed, setDismissed] = useState(() => safeGet(storageKey) === '1');
  const [enabled, setEnabled] = useState(false);
  const onSafePage = pathname === '/student' || pathname === '/student/' || pathname.startsWith('/student/questions');
  const companyDone = safeGet(COMPANY_KEY + uid) === '1';

  useEffect(() => {
    if (dismissed || !uid || !onSafePage || !companyDone || enabled) return undefined;
    let live = true;
    learningService.getState().then(res => { if (live && res.data?.data?.rolloutEnabled === true) setEnabled(true); }).catch(() => {});
    return () => { live = false; };
  }, [dismissed, uid, onSafePage, companyDone, enabled]);

  if (dismissed || !enabled || !onSafePage || !companyDone) return null;
  const close = (go) => {
    try { localStorage.setItem(storageKey, '1'); } catch { /* storage unavailable */ }
    setDismissed(true);
    if (go) navigate('/student/practice?tab=learning');
  };
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="learning-announce-title">
      <div className="relative w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-900 p-6 shadow-xl">
        <button type="button" onClick={() => close(false)} aria-label="Close" className="absolute right-3 top-3 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"><X className="h-4 w-4" /></button>
        <div className="mb-3 grid h-10 w-10 place-items-center rounded-lg bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"><Route className="h-5 w-5" /></div>
        <h2 id="learning-announce-title" className="text-lg font-semibold text-stone-900 dark:text-stone-100">Your Learning Path is now live</h2>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">
          Take a short diagnostic to get a personalized roadmap, daily plan, lessons and practice MCQs — Foundation, Newbie, Intermediate and Pro. Your existing practice progress is untouched.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => close(false)} className="rounded-md px-3 py-2 text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800">Later</button>
          <button type="button" onClick={() => close(true)} className="rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">Start learning</button>
        </div>
      </div>
    </div>
  );
}
