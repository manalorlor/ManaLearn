import React, { useState } from 'react';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span className="w-9 h-9 rounded-lg bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
        {!imgFailed ? (
          <img
            src="/assets/aistudio/logo_bf0e7af6.jpg"
            alt="MANATECH main logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain"
          />
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M6 7L16 3L26 7V16C26 22.5 21.6 27.5 16 29C10.4 27.5 6 22.5 6 16V7Z"
              className="stroke-blue-700"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M10.5 20V11L16 16.5L21.5 11V20"
              className="stroke-blue-700"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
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
