import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" className="fill-blue-700 dark:fill-blue-600" />
        <path
          d="M8 22V10L16 17.5L24 10V22"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="9" r="1.75" fill="#93C5FD" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white text-base">
            Mana<span className="text-blue-700 dark:text-blue-400">Learn</span>
          </span>
          <span className="text-[10px] font-medium tracking-wide text-slate-500 dark:text-slate-400 mt-0.5">
            powered by MANATECH
          </span>
        </span>
      )}
    </span>
  );
};
