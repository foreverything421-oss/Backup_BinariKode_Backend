import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/auth/hooks/useAuth';
import notificationApi from '@/shared/services/notificationApi';
import { isEnabled as desktopEnabled, showNative } from '@/shared/utils/browserNotifications';

const POLL_MS = 45000;

/**
 * Polls the unread count while the tab is visible (and on focus), and loads the
 * latest notifications on demand. Shows a toast when new ones arrive.
 */
export function useNotifications() {
  const { user } = useAuth();
  const role = user?.role;
  const enabled = Boolean(user);

  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const prevCount = useRef(null);
  const lastSeen = useRef(null); // createdAt of the newest notification already surfaced

  const loadItems = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const data = await notificationApi.list(role, { limit: 10 });
      setItems(data.items || []);
      setUnreadCount(data.unreadCount ?? 0);
      prevCount.current = data.unreadCount ?? 0;
      if (data.items?.[0] && !lastSeen.current) lastSeen.current = data.items[0].createdAt;
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [enabled, role]);

  const poll = useCallback(async () => {
    // Background tabs only keep polling when desktop alerts are on (that's their whole purpose)
    if (!enabled || (document.hidden && !desktopEnabled())) return;
    try {
      const count = await notificationApi.unreadCount(role);
      const prev = prevCount.current;
      if (prev === null && count > 0 && !lastSeen.current) {
        // First poll after load: remember where we are so old notifications never pop up
        try {
          const first = await notificationApi.list(role, { limit: 1 });
          if (first.items?.[0]) lastSeen.current = first.items[0].createdAt;
        } catch { /* ignore */ }
      }
      prevCount.current = count;
      setUnreadCount(count);
      if (prev !== null && count > prev) {
        // New notification(s) arrived: surface the newest ones (native when the tab is in the background)
        try {
          const data = await notificationApi.list(role, { limit: 3, unreadOnly: true });
          const since = lastSeen.current;
          const fresh = (data.items || []).filter((n) => !since || new Date(n.createdAt) > new Date(since)).reverse();
          if (data.items?.[0]) lastSeen.current = data.items[0].createdAt;
          fresh.forEach((n) => {
            const shown = document.hidden && showNative({ id: n._id, title: n.title, body: n.body, link: n.link });
            if (!shown) toast(n.title, { icon: '🔔' });
          });
          window.dispatchEvent(new CustomEvent('binarikode:notifications-updated', { detail: fresh }));
        } catch { /* alerts are best-effort */ }
      }
    } catch { /* polling failures are silent; next tick retries */ }
  }, [enabled, role]);

  useEffect(() => {
    if (!enabled) return undefined;
    const id = setInterval(poll, POLL_MS);
    const onVisible = () => { if (!document.hidden) poll(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    void Promise.resolve().then(poll);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [enabled, poll]);

  const markRead = useCallback(async (id) => {
    setItems((list) => list.map((n) => (n._id === id ? { ...n, readAt: n.readAt || new Date().toISOString() } : n)));
    try {
      const { unreadCount: c } = await notificationApi.markRead(role, id);
      setUnreadCount(c);
      prevCount.current = c;
    } catch { /* ignore */ }
  }, [role]);

  const markAllRead = useCallback(async () => {
    setItems((list) => list.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
    setUnreadCount(0);
    prevCount.current = 0;
    try { await notificationApi.markAllRead(role); } catch { loadItems(); }
  }, [role, loadItems]);

  const remove = useCallback(async (id) => {
    setItems((list) => list.filter((n) => n._id !== id));
    try {
      const { unreadCount: c } = await notificationApi.remove(role, id);
      setUnreadCount(c);
      prevCount.current = c;
    } catch { loadItems(); }
  }, [role, loadItems]);

  return { unreadCount, items, loading, error, loadItems, markRead, markAllRead, remove };
}

export default useNotifications;
