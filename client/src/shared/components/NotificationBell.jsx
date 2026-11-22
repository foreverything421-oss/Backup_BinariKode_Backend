import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '@/auth/hooks/useAuth';
import useNotifications from '@/shared/hooks/useNotifications';
import NotificationItem from './NotificationItem';
import { safeLink } from '@/shared/utils/notificationUtils';

export default function NotificationBell() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { unreadCount, items, loading, error, loadItems, markRead, markAllRead, remove } = useNotifications();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) loadItems();
  };

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const openItem = (n) => {
    if (!n.readAt) markRead(n._id);
    const to = safeLink(n.link);
    setOpen(false);
    if (to) navigate(to);
  };

  const viewAllPath =
    user?.role === 'student' ? '/student/notifications'
      : user?.role === 'teacher' || user?.role === 'hod' ? '/teacher/notifications'
        : '/admin/notifications';

  return (
    <div className="relative" ref={wrapRef}>
      <button
        type="button"
        onClick={toggle}
        className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] transition-colors relative cursor-pointer bg-transparent border-0"
        title="Notifications"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Bell size={17} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold leading-4 text-center ring-2 ring-white dark:ring-[#141210]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-[360px] max-w-[calc(100vw-24px)] rounded-xl bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] shadow-xl overflow-hidden z-50"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#e0dbce] dark:border-[#292524]">
            <span className="text-sm font-bold text-stone-900 dark:text-stone-100">Notifications</span>
            <button
              type="button"
              onClick={markAllRead}
              disabled={unreadCount === 0}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed bg-transparent border-0 cursor-pointer"
            >
              <CheckCheck size={13} /> Mark all read
            </button>
          </div>

          <div className="max-h-[420px] overflow-y-auto">
            {loading && items.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-stone-400">Loading…</p>
            ) : error && items.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-stone-500">
                Couldn't load notifications.{' '}
                <button type="button" onClick={loadItems} className="text-amber-700 font-semibold underline bg-transparent border-0 cursor-pointer">Retry</button>
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <Bell size={22} className="mx-auto text-stone-300 dark:text-stone-600 mb-2" />
                <p className="text-sm font-semibold text-stone-700 dark:text-stone-300">You're all caught up</p>
                <p className="text-xs text-stone-400 mt-0.5">New activity will show up here.</p>
              </div>
            ) : (
              items.map((n) => <NotificationItem key={n._id} n={n} onOpen={openItem} onRemove={remove} />)
            )}
          </div>

          <button
            type="button"
            onClick={() => { setOpen(false); navigate(viewAllPath); }}
            className="w-full px-4 py-2.5 text-xs font-semibold text-center text-amber-700 dark:text-amber-400 border-t border-[#e0dbce] dark:border-[#292524] bg-[#fbfaf7] dark:bg-[#1c1917] hover:underline cursor-pointer"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}
