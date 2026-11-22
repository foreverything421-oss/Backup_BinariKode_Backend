import { Link } from 'react-router-dom';

/**
 * Pure SVG Glyph of the BinariKode Logo Mark
 */
export const LogoIcon = ({
  size = 24,
  stroke = '#0B0908',
  strokeWidth = 10,
  className = '',
}) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M24 14V86M24 14L62 32L24 50L68 68L24 86" />
  </svg>
);

/**
 * Styled rounded squircle badge container holding the BinariKode Logo
 * Matches: width/height, border-radius (~23%), background {{accent}}, stroke #0B0908
 */
export const LogoBadge = ({
  size = 36, // px
  className = '',
  stroke = '#0B0908',
}) => {
  const iconSize = Math.round(size * 0.6);
  const borderRadius = Math.round(size * 0.23);

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${borderRadius}px`,
      }}
      className={`bg-amber-600 dark:bg-amber-500 flex items-center justify-center flex-shrink-0 shadow-xs transition-transform duration-200 select-none ${className}`}
    >
      <LogoIcon size={iconSize} stroke={stroke} />
    </div>
  );
};

/**
 * Complete Brand Component with optional typography and subtext
 */
export const Logo = ({
  size = 'md', // 'xs' (24px) | 'sm' (32px) | 'md' (36px) | 'lg' (44px) | 'xl' (56px)
  withText = true,
  subtitle = null,
  asLink = false,
  to = '/',
  className = '',
}) => {
  const sizeMap = {
    xs: { badge: 24, text: 'text-sm', sub: 'text-[9px]' },
    sm: { badge: 32, text: 'text-base', sub: 'text-[10px]' },
    md: { badge: 36, text: 'text-lg', sub: 'text-[10px]' },
    lg: { badge: 44, text: 'text-2xl', sub: 'text-[11px]' },
    xl: { badge: 56, text: 'text-3xl', sub: 'text-xs' },
  };

  const currentSize = typeof size === 'number' ? { badge: size, text: 'text-lg', sub: 'text-[10px]' } : sizeMap[size] || sizeMap.md;

  const content = (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <LogoBadge size={currentSize.badge} />
      {withText && (
        <div className="flex flex-col min-w-0">
          <div className={`flex items-center tracking-tight leading-none font-ibm-sans ${currentSize.text}`}>
            <span className="font-extrabold text-stone-900 dark:text-stone-100">Binari</span>
            <span className="font-bold text-amber-600 dark:text-amber-500">Kode</span>
          </div>
          {subtitle && (
            <span
              className={`font-ibm-mono text-stone-500 dark:text-stone-400 font-medium uppercase tracking-widest mt-1 ${currentSize.sub}`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (asLink) {
    return (
      <Link to={to} className="inline-flex items-center group cursor-pointer no-underline">
        {content}
      </Link>
    );
  }

  return content;
};

export default Logo;
