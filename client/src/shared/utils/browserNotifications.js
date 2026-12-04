/**
 * Thin wrapper around the browser Notification API.
 * Native alerts only appear while a BinariKode tab is open (we poll the server);
 * they are not background push messages.
 */
const PREF_KEY = 'bk-desktop-notifications'; // 'on' | 'off'
const SNOOZE_KEY = 'bk-notif-prompt-snoozed-until';
const SNOOZE_DAYS = 7;

let examSuppressed = false;
export const setExamNotificationSuppression = (active) => {
  examSuppressed = Boolean(active);
};

const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

export const isSupported = () => typeof window !== 'undefined' && 'Notification' in window;

export const getPermission = () => (isSupported() ? Notification.permission : 'unsupported'); // default | granted | denied

export const isEnabled = () =>
  isSupported() && Notification.permission === 'granted' && safe(() => localStorage.getItem(PREF_KEY), null) !== 'off';

export const setEnabledPref = (on) => safe(() => localStorage.setItem(PREF_KEY, on ? 'on' : 'off'));

/** Must be called from a user gesture (a click). Resolves to the final permission. */
export const requestPermission = async () => {
  if (!isSupported()) return 'unsupported';
  let result;
  try {
    result = await Notification.requestPermission();
  } catch {
    // Very old Safari uses the callback form
    result = await new Promise((resolve) => Notification.requestPermission(resolve));
  }
  if (result === 'granted') setEnabledPref(true);
  return result;
};

export const shouldPrompt = () => {
  if (!isSupported() || Notification.permission !== 'default') return false;
  const until = Number(safe(() => localStorage.getItem(SNOOZE_KEY), 0)) || 0;
  return Date.now() > until;
};

export const snoozePrompt = (days = SNOOZE_DAYS) =>
  safe(() => localStorage.setItem(SNOOZE_KEY, String(Date.now() + days * 86400000)));

/** Shows a native notification. Clicking focuses the tab and opens the link. */
export const showNative = ({ id, title, body, link }) => {
  if (examSuppressed || !isEnabled()) return false;
  try {
    const n = new Notification(title, { body: body || '', icon: '/logo256.png', tag: id || title });
    n.onclick = () => {
      window.focus();
      if (typeof link === 'string' && link.startsWith('/') && !link.startsWith('//')) window.location.assign(link);
      n.close();
    };
    return true;
  } catch {
    return false;
  }
};
