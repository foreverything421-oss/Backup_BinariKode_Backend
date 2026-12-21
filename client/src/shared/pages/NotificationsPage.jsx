import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import notificationApi from '@/shared/services/notificationApi';
import NotificationItem from '@/shared/components/NotificationItem';
import NotificationSettings from '@/shared/components/NotificationSettings';
import { safeLink } from '@/shared/utils/notificationUtils';

export default function NotificationsPage() {
  const { user } = useAuth();
  const role = user?.role;
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await notificationApi.list(role, { limit: 20, unreadOnly: unreadOnly || undefined });
      setItems(data.items || []);
      setCursor(data.nextCursor);
      setUnread(data.unreadCount ?? 0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [role, unreadOnly]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await notificationApi.list(role, { limit: 20, unreadOnly: unreadOnly || undefined });
        if (!cancelled) {
          setItems(data.items || []);
          setCursor(data.nextCursor);
          setUnread(data.unreadCount ?? 0);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [role, unreadOnly]);

  const loadMore = async () => {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const data = await notificationApi.list(role, { limit: 20, before: cursor, unreadOnly: unreadOnly || undefined });
      setItems((list) => [...list, ...(data.items || [])]);
      setCursor(data.nextCursor);
    } catch {
      setError(true);
    } finally {
      setLoadingMore(false);
    }
  };

  const open = async (n) => {
    if (!n.readAt) {
      setItems((l) => l.map((x) => (x._id === n._id ? { ...x, readAt: new Date().toISOString() } : x)));
      notificationApi.markRead(role, n._id).then((d) => setUnread(d.unreadCount)).catch(() => {});
    }
    const to = safeLink(n.link);
    if (to) navigate(to);
  };

  const remove = async (id) => {
    setItems((l) => l.filter((x) => x._id !== id));
    notificationApi.remove(role, id).then((d) => setUnread(d.unreadCount)).catch(load);
  };

  const readAll = async () => {
    setItems((l) => l.map((x) => ({ ...x, readAt: x.readAt || new Date().toISOString() })));
    setUnread(0);
    notificationApi.markAllRead(role).catch(load);
  };

  return (
    <div className="space-y-5 animate-fade-in font-ibm-sans max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-stone-900 dark:text-stone-100 tracking-tight flex items-center gap-2.5">
            <Bell className="text-amber-700 dark:text-amber-400" size={22} /> Notifications
          </h2>
          <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">
            {unread > 0 ? `${unread} unread` : 'You are all caught up'}. Notifications are kept for 90 days.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
            <input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} />
            Unread only
          </label>
          <button onClick={readAll} disabled={unread === 0} className="btn-secondary btn-sm disabled:opacity-40">
            <CheckCheck size={13} /> Mark all read
          </button>
        </div>
      </div>

      <div className="rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] overflow-hidden">
        {loading ? (
          <p className="px-4 py-12 text-center text-sm text-stone-400">Loading…</p>
        ) : error && items.length === 0 ? (
          <div className="px-4 py-12 text-center text-sm text-stone-500">
            Couldn't load notifications.{' '}
            <button onClick={load} className="text-amber-700 font-semibold underline bg-transparent border-0 cursor-pointer">Retry</button>
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <Bell size={26} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
            <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">
              {unreadOnly ? 'No unread notifications' : 'No notifications yet'}
            </p>
          </div>
        ) : (
          items.map((n) => <NotificationItem key={n._id} n={n} onOpen={open} onRemove={remove} />)
        )}
      </div>

      {cursor && (
        <div className="text-center">
          <button onClick={loadMore} disabled={loadingMore} className="btn-secondary btn-sm">
            {loadingMore ? 'Loading…' : 'Load more'}
          </button>
        </div>
      )}

      <NotificationSettings />
    </div>
  );
}
