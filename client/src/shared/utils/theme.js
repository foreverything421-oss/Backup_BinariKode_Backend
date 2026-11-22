/**
 * Common color and theme utility mappings for UI consistency.
 */

export const ROLE_STYLES = {
  super_admin: {
    label: 'Super Admin',
    badgeClass: 'badge-role-admin',
  },
  college_admin: {
    label: 'College Admin',
    badgeClass: 'badge-role-admin',
  },
  hod: {
    label: 'HOD',
    badgeClass: 'badge-role-teacher',
  },
  admin: {
    label: 'Admin',
    badgeClass: 'badge-role-admin',
    accentColor: 'text-stone-800',
    bgColor: 'bg-stone-100',
    borderColor: 'border-stone-300',
  },
  teacher: {
    label: 'Teacher',
    badgeClass: 'badge-role-teacher',
    accentColor: 'text-amber-800',
    bgColor: 'bg-amber-50',
    borderColor: 'border-amber-300',
  },
  student: {
    label: 'Student',
    badgeClass: 'badge-role-student',
    accentColor: 'text-emerald-800',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-300',
  },
};

export const DIFFICULTY_STYLES = {
  Easy: {
    label: 'Easy',
    badgeClass: 'badge-easy',
    color: 'text-emerald-700',
  },
  Medium: {
    label: 'Medium',
    badgeClass: 'badge-medium',
    color: 'text-amber-800',
  },
  Hard: {
    label: 'Hard',
    badgeClass: 'badge-hard',
    color: 'text-rose-700',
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
