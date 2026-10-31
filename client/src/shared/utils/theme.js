/**
 * Common color and theme utility mappings for UI consistency.
 */

export const ROLE_STYLES = {
  admin: {
    label: 'Admin',
    badgeClass: 'badge-role-admin',
    accentColor: 'text-violet-400',
    bgColor: 'bg-violet-500/10',
    borderColor: 'border-violet-500/20',
  },
  teacher: {
    label: 'Teacher',
    badgeClass: 'badge-role-teacher',
    accentColor: 'text-blue-400',
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/20',
  },
  student: {
    label: 'Student',
    badgeClass: 'badge-role-student',
    accentColor: 'text-emerald-400',
    bgColor: 'bg-emerald-500/10',
    borderColor: 'border-emerald-500/20',
  },
};

export const DIFFICULTY_STYLES = {
  Easy: {
    label: 'Easy',
    badgeClass: 'badge-easy',
    color: 'text-emerald-400',
  },
  Medium: {
    label: 'Medium',
    badgeClass: 'badge-medium',
    color: 'text-amber-400',
  },
  Hard: {
    label: 'Hard',
    badgeClass: 'badge-hard',
    color: 'text-red-400',
  },
};

export const formatDate = (dateStr, options = {}) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    ...options,
  });
};
