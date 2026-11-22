import { Shield, GraduationCap, User as UserIcon, Building2 } from 'lucide-react';
import { ROLE_STYLES } from '@/shared/utils/theme';

const ICONS = {
  super_admin: Shield,
  college_admin: Shield,
  admin: Shield,
  hod: Building2,
  teacher: GraduationCap,
  student: UserIcon,
};

/**
 * Shows the user's real role. Unknown roles show their own name,
 * never a silent "Student" fallback.
 */
export default function RoleBadge({ role, withIcon = true }) {
  const style = ROLE_STYLES[role];
  const Icon = ICONS[role] || UserIcon;
  const label = style?.label || (role ? String(role).replace(/_/g, ' ') : 'Unknown');
  return (
    <span className={`${style?.badgeClass || 'badge-role-admin'} inline-flex items-center gap-1 font-ibm-mono`}>
      {withIcon && <Icon size={12} />} {label}
    </span>
  );
}
