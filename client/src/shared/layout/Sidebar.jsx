import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bookmark, Terminal, LayoutDashboard, Users, BookOpen, ClipboardList,
  LogOut, ChevronRight, Shield, FileCheck, Building2, Sun, Moon, Settings, X, Check, ChevronUp
} from 'lucide-react';
import { LogoBadge } from '@/shared/components/Logo';
import { useAuth } from '@/auth/hooks/useAuth';
import { useTheme } from '@/shared/context/ThemeContext';
import toast from 'react-hot-toast';

const NAV_ITEMS = {
  super_admin: [
    { to: '/admin/questions', icon: BookOpen, label: 'Questions' },
    { to: '/admin', icon: Building2, label: 'Organizations Hub', exact: true },
    { to: '/admin/assessments', icon: FileCheck, label: 'Assessments' },
    { to: '/admin/departments', icon: BookOpen, label: 'Departments' },
    { to: '/admin/emails', icon: Shield, label: 'Authorized Emails' },
    { to: '/admin/users', icon: Users, label: 'Registered Users' },
  ],
  college_admin: [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/admin/assessments', icon: FileCheck, label: 'Assessments' },
    { to: '/admin/departments', icon: Building2, label: 'Departments & HODs' },
    { to: '/admin/emails', icon: Shield, label: 'Authorized Emails' },
    { to: '/admin/users', icon: Users, label: 'Registered Users' },
  ],
  admin: [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/admin/assessments', icon: FileCheck, label: 'Assessments' },
    { to: '/admin/departments', icon: Building2, label: 'Departments & HODs' },
    { to: '/admin/emails', icon: Shield, label: 'Authorized Emails' },
    { to: '/admin/users', icon: Users, label: 'Registered Users' },
  ],
  hod: [
    { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/teacher/faculty', icon: Users, label: 'Faculty & Staff' },
    { to: '/teacher/tests', icon: FileCheck, label: 'Assessments' },
    { to: '/teacher/questions', icon: BookOpen, label: 'Questions' },
    { to: '/teacher/students', icon: ClipboardList, label: 'Students' },
  ],
  teacher: [
    { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/teacher/tests', icon: FileCheck, label: 'Assessments' },
    { to: '/teacher/questions', icon: BookOpen, label: 'Questions' },
    { to: '/teacher/students', icon: Users, label: 'Students' },
  ],
  student: [
    { to: '/student', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/student/practice', icon: BookOpen, label: 'Practice' },
    { to: '/student/tests', icon: FileCheck, label: 'Assessments' },
    { to: '/student/submissions', icon: ClipboardList, label: 'My Submissions' },
    { to: '/student/solve-later', icon: Bookmark, label: 'Solve Later' },
  ],
};

const ROLE_BADGES = {
  super_admin: 'bg-purple-100/80 dark:bg-purple-950/60 text-purple-900 dark:text-purple-300 border-purple-300 dark:border-purple-800/60',
  college_admin: 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-700',
  admin: 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-700',
  hod: 'bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800/60',
  teacher: 'bg-amber-100/80 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border-amber-300 dark:border-amber-800/60',
  student: 'bg-emerald-100/80 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800/60',
};

const Sidebar = ({ open = false, onClose = () => {}, collapsed = false, onCollapse = null, peek = false, onHover = null }) => {
  const { user, logout } = useAuth();
  const { theme, setTheme, isDark } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuTimeoutRef = useRef(null);
  const menuRef = useRef(null);

  const hubAdmin = user?.tenantKind === 'micro_hub' && ['college_admin', 'admin'].includes(user?.role);
  const ownedStaff = user?.hubManagement && ['college_admin', 'teacher', 'admin'].includes(user?.role);
  const navItems = ownedStaff ? [
    { to: '/teacher', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    ...(['college_admin', 'admin'].includes(user.role) ? [{ to: '/teacher/faculty', icon: Users, label: 'Teachers & Co-admins' }] : []),
    { to: '/teacher/students', icon: Users, label: 'Students' },
    { to: '/teacher/tests', icon: FileCheck, label: 'Assessments' },
    { to: '/teacher/questions', icon: BookOpen, label: 'Questions' },
  ] : hubAdmin ? [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
    { to: '/teacher/tests', icon: FileCheck, label: 'Assessments' },
    { to: '/teacher/questions', icon: BookOpen, label: 'Questions' },
  ] : (NAV_ITEMS[user?.role] || []).filter((item) => user?.tenantKind !== 'micro_hub' || !['/student/questions', '/student/practice', '/student/solve-later'].includes(item.to));

  const isActive = (to, exact) =>
    exact ? location.pathname === to : location.pathname.startsWith(to) || (to === '/student/practice' && location.pathname.startsWith('/student/questions'));

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('Logged out successfully');
    } catch (err) {
      console.warn('Logout warning:', err);
    } finally {
      setShowUserMenu(false);
      setLoggingOut(false);
      // Direct user cleanly to the home "/" route
      window.location.href = '/';
    }
  };

  const handleMouseEnter = () => {
    if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    setShowUserMenu(true);
  };

  const handleMouseLeave = () => {
    menuTimeoutRef.current = setTimeout(() => {
      setShowUserMenu(false);
    }, 250);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (menuTimeoutRef.current) clearTimeout(menuTimeoutRef.current);
    };
  }, []);

  return (
    <>
      {/* Mobile/tablet backdrop */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity duration-200 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />
      <aside
        aria-label="Primary navigation"
        onMouseEnter={() => onHover?.(true)}
        onMouseLeave={() => onHover?.(false)}
        className={`fixed left-0 top-0 h-full w-[260px] max-w-[85vw] transition-[transform,background-color,border-color] duration-200 ease-out ${collapsed ? (peek ? 'lg:translate-x-0 lg:top-16 lg:h-[calc(100%-4rem)] lg:shadow-xl' : 'lg:-translate-x-full') : 'lg:translate-x-0'} ${open ? 'translate-x-0' : '-translate-x-full'} bg-white dark:bg-[#141210] border-r border-[#e0dbce] dark:border-[#292524] flex flex-col z-40 shadow-sm font-ibm-sans`}>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/60 dark:bg-[#1c1917]/50">
          <div className="flex items-center gap-3">
            <LogoBadge size={36} />
            <div className="min-w-0">
              <div className="flex items-center text-base tracking-tight leading-none">
                <span className="font-extrabold text-stone-900 dark:text-stone-100">Binari</span>
                <span className="font-bold text-amber-600 dark:text-amber-500">Kode</span>
              </div>
              <p className="text-[10px] font-ibm-mono text-stone-500 dark:text-stone-400 font-medium uppercase tracking-wider mt-1">
                Campus Platform
              </p>
            </div>
          </div>
          <span className="hidden lg:inline text-[10px] font-ibm-mono font-semibold px-1.5 py-0.5 rounded bg-amber-100/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 border border-amber-300/60 dark:border-amber-800/40">
            v1.0
          </span>
          <button
            type="button"
            onClick={() => { onClose(); onCollapse?.(); }}
            aria-label="Hide sidebar"
            title="Hide sidebar"
            className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 p-3 overflow-y-auto space-y-1">
          <p className="text-[10px] font-semibold text-stone-400 dark:text-stone-500 uppercase tracking-widest px-3 mb-2 mt-1 font-ibm-mono">
            System Menu
          </p>
          <ul className="flex flex-col gap-1">
            {navItems.map(({ to, icon: Icon, label, exact }) => (
              <li key={to}>
                <Link
                  to={to}
                  className={isActive(to, exact) ? 'nav-item-active' : 'nav-item'}
                >
                  <Icon size={17} className="flex-shrink-0" />
                  <span className="flex-1 truncate">{label}</span>
                  {isActive(to, exact) && (
                    <ChevronRight size={14} className="opacity-80 text-amber-700 dark:text-amber-400" />
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Left Sidebar Footer: User Card with Hover/Click Popover Menu */}
        <div
          ref={menuRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="p-3 border-t border-[#e0dbce] dark:border-[#292524] bg-[#f6f4ee]/30 dark:bg-[#18181b]/30 relative"
        >
          {/* Popover Options Menu */}
          {showUserMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-white dark:bg-[#141210] border border-[#e0dbce] dark:border-[#292524] rounded-xl shadow-xl p-1.5 z-50 animate-slide-up font-ibm-sans">
              {/* Menu User Header */}
              <div className="px-3 py-2 border-b border-[#e0dbce]/70 dark:border-[#292524]/70 mb-1">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <p className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                    {user?.fullName || 'Anonymous User'}
                  </p>
                  <span className={`text-[9px] font-ibm-mono font-semibold uppercase px-1.5 py-0.5 rounded border ${ROLE_BADGES[user?.role] || 'bg-stone-100 text-stone-800'}`}>
                    {user?.role || 'Guest'}
                  </span>
                </div>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate font-ibm-mono">
                  {user?.email}
                </p>
              </div>

              {/* Menu Item: Quick Theme Toggle */}
              <button
                type="button"
                onClick={() => {
                  const next = isDark ? 'light' : 'dark';
                  setTheme(next);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] rounded-lg transition-colors cursor-pointer text-left"
              >
                {isDark ? (
                  <Sun size={15} className="text-amber-500 flex-shrink-0" />
                ) : (
                  <Moon size={15} className="text-stone-600 flex-shrink-0" />
                )}
                <span className="flex-1">Appearance</span>
                <span className="text-[10px] font-ibm-mono font-semibold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 capitalize">
                  {theme}
                </span>
              </button>

              {/* Menu Item: Settings */}
              <button
                onClick={() => {
                  setShowSettings(true);
                  setShowUserMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-stone-700 dark:text-stone-200 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-[#edeae1] dark:hover:bg-[#1c1917] rounded-lg transition-colors cursor-pointer text-left"
              >
                <Settings size={15} className="text-stone-500 dark:text-stone-400 flex-shrink-0" />
                <span className="flex-1">Settings</span>
                <span className="text-[10px] font-ibm-mono text-stone-400 dark:text-stone-500 capitalize">
                  {theme}
                </span>
              </button>

              {/* Menu Item: Sign Out */}
              <button
                type="button"
                disabled={loggingOut}
                onClick={(e) => {
                  e.stopPropagation();
                  handleLogout();
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer text-left mt-0.5 disabled:opacity-50"
              >
                {loggingOut ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-red-400 border-t-red-600 rounded-full animate-spin flex-shrink-0" />
                    <span className="flex-1 font-medium">Signing out...</span>
                  </>
                ) : (
                  <>
                    <LogOut size={15} className="flex-shrink-0" />
                    <span className="flex-1">Sign out</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* User Card Trigger */}
          <div
            onClick={(e) => {
              e.stopPropagation();
              setShowUserMenu((p) => !p);
            }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border border-[#e0dbce] dark:border-[#292524] bg-white dark:bg-[#1c1917] hover:border-amber-600/50 dark:hover:border-amber-500/50 hover:bg-stone-50 dark:hover:bg-[#1c1917] transition-all cursor-pointer shadow-2xs group select-none"
            title="Account options"
          >
            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800/60 flex items-center justify-center flex-shrink-0 text-amber-900 dark:text-amber-300 font-bold font-ibm-mono text-xs">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                  {user?.fullName || 'Anonymous User'}
                </p>
                <span className={`text-[9px] font-ibm-mono font-semibold uppercase px-1.5 py-0.5 rounded border ${ROLE_BADGES[user?.role] || 'bg-stone-100 text-stone-800'}`}>
                  {user?.role || 'Guest'}
                </span>
              </div>
              <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate font-ibm-mono mt-0.5">
                {user?.email}
              </p>
            </div>
            <ChevronUp size={14} className={`text-stone-400 group-hover:text-stone-600 dark:group-hover:text-stone-300 transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </aside>

      {/* Settings Modal (Appearance + Preferences) */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in font-ibm-sans">
          <div className="card w-full max-w-md bg-white dark:bg-[#141210] border-[#e0dbce] dark:border-[#292524] shadow-2xl p-6 relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-4 right-4 p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800/50 flex items-center justify-center text-amber-800 dark:text-amber-400">
                <Settings size={20} />
              </div>
              <div>
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Platform Settings
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Manage display theme and workspace preferences
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Theme Selector */}
              <div>
                <label className="label">Interface Appearance</label>
                <div className="grid grid-cols-2 gap-3 mt-1.5">
                  {/* Light Mode Option Card */}
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                      !isDark
                        ? 'border-amber-600 bg-amber-50/70 dark:bg-amber-950/30 ring-2 ring-amber-500/30'
                        : 'border-[#e0dbce] dark:border-[#292524] hover:border-stone-400 dark:hover:border-stone-600 bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-7 h-7 rounded-lg bg-white border border-[#e0dbce] flex items-center justify-center text-amber-700 shadow-2xs">
                        <Sun size={16} />
                      </div>
                      {!isDark && (
                        <span className="w-5 h-5 rounded-full bg-amber-600 text-white flex items-center justify-center">
                          <Check size={12} />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      Light Mode
                    </p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 font-ibm-mono mt-0.5">
                      Warm ivory canvas
                    </p>
                  </button>

                  {/* Dark Mode Option Card */}
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative ${
                      isDark
                        ? 'border-amber-500 bg-amber-950/40 ring-2 ring-amber-500/30'
                        : 'border-[#e0dbce] dark:border-[#292524] hover:border-stone-400 dark:hover:border-stone-600 bg-[#f6f4ee]/50 dark:bg-[#1c1917]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-7 h-7 rounded-lg bg-[#09090b] border border-[#292524] flex items-center justify-center text-amber-400 shadow-2xs">
                        <Moon size={16} />
                      </div>
                      {isDark && (
                        <span className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center font-bold">
                          <Check size={12} />
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-stone-900 dark:text-stone-100">
                      Dark Mode
                    </p>
                    <p className="text-[10px] text-stone-500 dark:text-stone-400 font-ibm-mono mt-0.5">
                      Obsidian canvas
                    </p>
                  </button>
                </div>
              </div>

              {/* User Account Info */}
              <div className="pt-3 border-t border-[#e0dbce] dark:border-[#292524] space-y-2">
                <label className="label">Account Identity</label>
                <div className="bg-[#f6f4ee] dark:bg-[#1c1917] p-3 rounded-lg border border-[#e0dbce] dark:border-[#292524] space-y-1 font-ibm-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Name:</span>
                    <span className="text-stone-900 dark:text-stone-100 font-semibold">{user?.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Email:</span>
                    <span className="text-stone-900 dark:text-stone-200">{user?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500 dark:text-stone-400">Role:</span>
                    <span className="uppercase text-amber-700 dark:text-amber-400 font-bold">{user?.role}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowSettings(false)}
                className="btn-primary btn-sm cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
