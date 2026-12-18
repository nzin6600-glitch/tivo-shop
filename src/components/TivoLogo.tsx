import React from 'react';

export function TivoLogo({ size = 40, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-label="TIVO SHOP Logo">
        <rect width="128" height="128" rx="28" fill="#07080C" />
        <path
          d="M64 14L106 30V62C106 88 88 106 64 116C40 106 22 88 22 62V30L64 14Z"
          fill="#10121C"
          stroke="#F59E0B"
          strokeWidth="6"
        />
        <path d="M40 50L50 64L64 42L78 64L88 50L83 78H45L40 50Z" fill="#F59E0B" />
        <rect x="45" y="83" width="38" height="7" rx="3.5" fill="#DC2626" />
      </svg>
      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-black tracking-widest text-[#F59E0B]">TIVO SHOP</span>
          <span className="text-[10px] font-semibold tracking-wider text-zinc-400">ESPORTS FINTECH</span>
        </div>
      )}
    </div>
  );
}
