import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import NotificationBell from '@/shared/components/NotificationBell';
import { useAuth } from '@/auth/hooks/useAuth';

const getPageTitle = (pathname) => {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 1) return 'Dashboard';
  const last = segments[segments.length - 1];
  return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ');
};

const Navbar = ({ onMenuClick, menuOpen = false, collapsed = false, onHover = null }) => {
  const { user } = useAuth();
  const location = useLocation();
  const title = getPageTitle(location.pathname);

  return (
    <header className={`fixed top-0 left-0 ${collapsed ? 'lg:left-0' : 'lg:left-[260px]'} right-0 h-16 bg-white/95 dark:bg-[#141210]/95 border-b border-[#e0dbce] dark:border-[#292524] z-30 backdrop-blur-md flex items-center justify-between gap-2 px-3 sm:px-6 font-ibm-sans shadow-2xs transition-colors duration-150`}>
      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          onMouseEnter={() => onHover?.(true)}
          onMouseLeave={() => onHover?.(false)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
          className={`${collapsed ? '' : 'lg:hidden'} -ml-1 p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer flex-shrink-0`}
        >
          <Menu size={20} />
        </button>
        <h1 className="truncate text-base font-bold text-stone-900 dark:text-stone-100 tracking-tight">{title}</h1>
        <span className="hidden sm:inline-block flex-shrink-0 text-[10px] font-ibm-mono font-semibold px-2 py-0.5 rounded bg-amber-100/70 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800/50 capitalize">
          {user?.role || 'Guest'}
        </span>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <NotificationBell />
      </div>
    </header>
  );
};

export default Navbar;
