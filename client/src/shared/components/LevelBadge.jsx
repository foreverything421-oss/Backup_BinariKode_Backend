import { Lock } from 'lucide-react';

// Bronze / silver / gold shield badges for Newbie, Intermediate and Pro. Earned state comes from the server only.
const TIERS = {
  bronze: { fill: '#b9773f', stroke: '#7c4a1d', accent: '#e3b184' },
  silver: { fill: '#aab2bd', stroke: '#6b7280', accent: '#e5e7eb' },
  gold: { fill: '#d9a521', stroke: '#8a6508', accent: '#f6dc86' },
};
const MARKS = { bronze: 1, silver: 2, gold: 3 };

const LevelBadge = ({ name, tier, earned, earnedAt, size = 56 }) => {
  const c = TIERS[tier] || TIERS.bronze;
  const marks = MARKS[tier] || 1;
  return (
    <div className="flex flex-col items-center gap-1 text-center" title={earned && earnedAt ? `${name} — earned ${new Date(earnedAt).toLocaleDateString()}` : earned ? name : `${name} — locked`}>
      <div className="relative" style={{ width: size, height: size, opacity: earned ? 1 : 0.4, filter: earned ? 'none' : 'grayscale(1)' }}>
        <svg viewBox="0 0 48 56" width={size} height={size * 56 / 48} role="img" aria-label={`${name} badge${earned ? '' : ' (locked)'}`}>
          <path d="M24 2 L44 9 V27 C44 40 35 49 24 54 C13 49 4 40 4 27 V9 Z" fill={c.fill} stroke={c.stroke} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 8 L38 13 V27 C38 36 32 43 24 47 C16 43 10 36 10 27 V13 Z" fill="none" stroke={c.accent} strokeWidth="1.5" />
          {Array.from({ length: marks }).map((_, i) => (
            <path key={i} d={`M17 ${34 - i * 8} L24 ${28 - i * 8} L31 ${34 - i * 8}`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </svg>
        {!earned && <Lock size={14} className="absolute -bottom-0.5 -right-0.5 text-stone-600 dark:text-stone-300 bg-white dark:bg-stone-900 rounded-full p-0.5" />}
      </div>
      <span className={`text-[11px] font-semibold ${earned ? 'text-stone-900 dark:text-stone-100' : 'text-stone-500 dark:text-stone-500'}`}>{name}</span>
    </div>
  );
};

export default LevelBadge;
