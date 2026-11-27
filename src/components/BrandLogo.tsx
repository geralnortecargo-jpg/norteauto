import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showWordmark = true,
}) => {
  const isDarkSurface = variant === 'dark';

  const iconDimension =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';

  const textSize =
    size === 'sm'
      ? 'text-base'
      : size === 'lg'
        ? 'text-xl'
        : 'text-[17px]';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDimension} shrink-0`}
        aria-hidden="true"
      >
        {/* Architectural Emblem Frame */}
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="9"
          fill={isDarkSurface ? '#1C1C20' : '#111113'}
          stroke={isDarkSurface ? '#3F3F46' : '#111113'}
          strokeWidth="1.5"
        />
        {/* Stylised "N" Road + North Compass Vector */}
        <path
          d="M12.5 29V13.5L27.5 26.5V11"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Champagne Gold North Pointer */}
        <path
          d="M27.5 9.5L31 13.5H24L27.5 9.5Z"
          fill="#D4AF6A"
        />
      </svg>

      {showWordmark && (
        <span
          className={`font-[var(--font-display)] ${textSize} font-bold tracking-[-0.02em] leading-none ${
            isDarkSurface ? 'text-white' : 'text-[#111113]'
          }`}
        >
          Norte <span className={isDarkSurface ? 'text-[#D4AF6A]' : 'text-[#9A7B3E]'}>Auto</span>
        </span>
      )}
    </span>
  );
};
