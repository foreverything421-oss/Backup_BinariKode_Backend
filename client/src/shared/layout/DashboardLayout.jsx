import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import NotificationPermissionPrompt from '@/shared/components/NotificationPermissionPrompt';

/**
 * Shared dashboard layout with sidebar + top navbar.
 * Desktop (lg+): fixed sidebar. Below lg: the sidebar is an off-canvas drawer
 * opened from the navbar's menu button.
 */
const DashboardLayout = ({ children }) => {
  const location = useLocation();
  // The drawer is bound to the route it was opened on, so navigating closes it
  const [openOn, setOpenOn] = useState(null);
  const navOpen = openOn === location.pathname;
  const setNavOpen = useCallback((v) => setOpenOn(v ? location.pathname : null), [location.pathname]);
  const closeNav = useCallback(() => setOpenOn(null), []);

  // While the drawer is open: lock body scroll and allow Escape to close
  useEffect(() => {
    if (!navOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setOpenOn(null); };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [navOpen]);

  // If the viewport grows to desktop size, make sure the drawer state is reset
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => { if (e.matches) setOpenOn(null); };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f4ee] dark:bg-[#09090b] text-stone-900 dark:text-stone-100 font-ibm-sans transition-colors duration-150">
      <Sidebar open={navOpen} onClose={closeNav} />
      <Navbar onMenuClick={() => setNavOpen(true)} menuOpen={navOpen} />
      <NotificationPermissionPrompt />
      {/* Main content — offset by sidebar width on desktop only */}
      <main className="lg:ml-[260px] pt-16 min-h-screen min-w-0">
        <div className="p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto min-w-0">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
