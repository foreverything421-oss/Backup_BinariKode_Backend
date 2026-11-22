import { Bell, Building2, CreditCard, MessageSquare, UserCheck, Users } from 'lucide-react';

export const timeAgo = (iso) => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
};

export const iconForType = (type = '') => {
  if (type.startsWith('plan')) return CreditCard;
  if (type.startsWith('seats')) return Users;
  if (type.startsWith('submission')) return MessageSquare;
  if (type.startsWith('invite')) return UserCheck;
  if (type.startsWith('college')) return Building2;
  return Bell;
};

// Only follow in-app paths; never an external or protocol-relative URL
export const safeLink = (link) => (typeof link === 'string' && link.startsWith('/') && !link.startsWith('//') ? link : null);
