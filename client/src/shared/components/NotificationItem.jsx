import { createElement } from 'react';
import { X } from 'lucide-react';
import { iconForType, timeAgo } from '@/shared/utils/notificationUtils';

export default function NotificationItem({ n, onOpen, onRemove }) {
  const unread = !n.readAt;
  return (
    <div
      className={`group flex gap-3 px-4 py-3 border-b border-[#e0dbce] dark:border-[#292524] last:border-0 transition-colors hover:bg-stone-50 dark:hover:bg-[#1c1917] ${
        unread ? 'bg-amber-50/60 dark:bg-amber-950/20' : ''
      }`}
    >
      <button
        type="button"
        onClick={() => onOpen(n)}
        className="flex gap-3 flex-1 min-w-0 text-left bg-transparent border-0 p-0 cursor-pointer"
      >
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 dark:bg-stone-800 text-amber-700 dark:text-amber-400">
          {createElement(iconForType(n.type), { size: 15 })}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block text-[13px] leading-snug ${unread ? 'font-bold text-stone-900 dark:text-stone-100' : 'font-medium text-stone-700 dark:text-stone-300'}`}>
            {n.title}
          </span>
          {n.body && <span className="block text-xs text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-2">{n.body}</span>}
          <span className="block text-[11px] text-stone-400 mt-1 font-ibm-mono">{timeAgo(n.createdAt)}</span>
        </span>
        {unread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-amber-600" aria-label="Unread" />}
      </button>
      <button
        type="button"
        onClick={() => onRemove(n._id)}
        className="self-start p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 opacity-0 group-hover:opacity-100 focus:opacity-100 bg-transparent border-0 cursor-pointer"
        aria-label="Dismiss notification"
        title="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}
