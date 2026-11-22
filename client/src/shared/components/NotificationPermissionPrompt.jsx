import { useEffect, useState } from 'react';
import { BellRing, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '@/auth/hooks/useAuth';
import { requestPermission, shouldPrompt, snoozePrompt } from '@/shared/utils/browserNotifications';

/**
 * Asks (politely, once in a while) for permission to show desktop notifications.
 * Browsers require the request to come from a click, so we show a card first.
 */
export default function NotificationPermissionPrompt() {
  const { user } = useAuth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    const t = setTimeout(() => setVisible(shouldPrompt()), 4000);
    return () => clearTimeout(t);
  }, [user]);

  if (!visible) return null;

  const enable = async () => {
    const result = await requestPermission();
    setVisible(false);
    if (result === 'granted') {
      toast.success('Desktop notifications are on.');
    } else if (result === 'denied') {
      toast('Desktop notifications are blocked. You can allow them in your browser\'s site settings.', { icon: 'ℹ️' });
      snoozePrompt(30);
    } else {
      snoozePrompt(); // dismissed without choosing
    }
  };

  const later = () => {
    snoozePrompt();
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Enable desktop notifications"
      className="fixed bottom-5 right-5 z-[60] w-[340px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-2xl p-4 animate-slide-up"
    >
      <button
        type="button"
        onClick={later}
        className="absolute top-2.5 right-2.5 p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 bg-transparent border-0 cursor-pointer"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
      <div className="flex gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
          <BellRing size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold text-stone-900 dark:text-stone-100">Turn on desktop notifications?</p>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
            Get an alert when a test is about to start, a teacher reviews your work, or something needs your attention, even when this tab is in the background.
          </p>
          <div className="flex gap-2 mt-3">
            <button type="button" onClick={enable} className="btn-primary btn-sm">Enable</button>
            <button type="button" onClick={later} className="btn-secondary btn-sm">Not now</button>
          </div>
        </div>
      </div>
    </div>
  );
}
