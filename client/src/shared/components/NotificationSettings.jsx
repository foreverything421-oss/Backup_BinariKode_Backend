import { useEffect, useState } from 'react';
import { Mail, MonitorSmartphone, Settings2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/auth/hooks/useAuth';
import notificationApi from '@/shared/services/notificationApi';
import {
  getPermission, isEnabled, isSupported, requestPermission, setEnabledPref,
} from '@/shared/utils/browserNotifications';

const CATEGORY_LABELS = {
  assessments: 'Tests and reminders',
  submissions: 'Submissions and reviews',
  proctoring: 'Proctoring alerts',
  plan: 'Plan and billing',
  seats: 'Student seats',
  invites: 'Invitations',
  colleges: 'College activity',
};

const CATEGORIES_BY_ROLE = {
  student: ['assessments', 'submissions'],
  teacher: ['assessments', 'submissions', 'proctoring', 'invites'],
  hod: ['assessments', 'submissions', 'proctoring', 'invites', 'seats'],
  college_admin: ['plan', 'seats', 'invites'],
  admin: ['plan', 'seats', 'invites'],
  super_admin: ['colleges'],
};

const Toggle = ({ checked, onChange, disabled, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${checked ? 'bg-amber-600' : 'bg-stone-300 dark:bg-stone-700'}`}
  >
    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
  </button>
);

export default function NotificationSettings() {
  const { user } = useAuth();
  const role = user?.role;
  const [prefs, setPrefs] = useState(null);
  const [desktop, setDesktop] = useState(isEnabled());
  const [permission, setPermission] = useState(getPermission());
  const [error, setError] = useState(false);

  useEffect(() => {
    notificationApi.getPreferences(role).then(setPrefs).catch(() => setError(true));
  }, [role]);

  const save = async (patch) => {
    const prev = prefs;
    setPrefs({ ...prefs, ...patch });
    try {
      setPrefs(await notificationApi.setPreferences(role, patch));
    } catch {
      setPrefs(prev);
      toast.error('Could not save your notification settings.');
    }
  };

  const toggleDesktop = async (on) => {
    if (on) {
      const result = permission === 'granted' ? 'granted' : await requestPermission();
      setPermission(getPermission());
      if (result !== 'granted') {
        toast('Allow notifications for this site in your browser to turn this on.', { icon: 'ℹ️' });
        return;
      }
      setEnabledPref(true);
      setDesktop(true);
    } else {
      setEnabledPref(false);
      setDesktop(false);
    }
  };

  const cats = (CATEGORIES_BY_ROLE[role] || []).filter((c) => !prefs || prefs.categories.includes(c));

  return (
    <div className="rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] p-5 space-y-5">
      <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
        <Settings2 size={15} className="text-amber-700 dark:text-amber-400" /> Notification settings
      </h3>

      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <MonitorSmartphone size={18} className="mt-0.5 text-stone-500" />
          <div>
            <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">Desktop notifications</p>
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
              {!isSupported()
                ? 'Your browser does not support desktop notifications.'
                : permission === 'denied'
                  ? 'Blocked in your browser. Allow notifications for this site in the address bar or site settings, then come back.'
                  : 'Pop-up alerts while this site is open in a tab, even in the background.'}
            </p>
          </div>
        </div>
        <Toggle label="Desktop notifications" checked={desktop} onChange={toggleDesktop} disabled={!isSupported() || permission === 'denied'} />
      </div>

      {error ? (
        <p className="text-xs text-stone-500">Couldn't load your other settings. Reload the page to try again.</p>
      ) : !prefs ? (
        <p className="text-xs text-stone-400">Loading settings…</p>
      ) : (
        <>
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <Mail size={18} className="mt-0.5 text-stone-500" />
              <div>
                <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">Email for important updates</p>
                <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                  Only key events: new tests, tests starting soon, plan expiry and seats full. Sent to {user?.email}.
                </p>
              </div>
            </div>
            <Toggle label="Email notifications" checked={prefs.emailEnabled} onChange={(v) => save({ emailEnabled: v })} />
          </div>

          {cats.length > 0 && (
            <div>
              <p className="text-sm font-semibold text-stone-900 dark:text-stone-100 mb-2">Show me notifications about</p>
              <div className="space-y-2">
                {cats.map((c) => {
                  const on = !prefs.mutedCategories.includes(c);
                  return (
                    <label key={c} className="flex items-center justify-between gap-4 text-sm text-stone-700 dark:text-stone-300 cursor-pointer">
                      <span>{CATEGORY_LABELS[c] || c}</span>
                      <Toggle
                        label={CATEGORY_LABELS[c] || c}
                        checked={on}
                        onChange={(v) => save({ mutedCategories: v ? prefs.mutedCategories.filter((x) => x !== c) : [...prefs.mutedCategories, c] })}
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
