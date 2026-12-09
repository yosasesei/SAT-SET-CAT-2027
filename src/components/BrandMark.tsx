interface BrandMarkProps {
  size?: 'sm' | 'lg';
  showTagline?: boolean;
}

export function BrandIconSvg({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="satSetGold" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F2E2B1" />
          <stop offset="55%" stopColor="#D4AF37" />
          <stop offset="100%" stopColor="#9D7D28" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="11" fill="#16201C" stroke="url(#satSetGold)" strokeWidth="2.2" />
      <path d="M10 15H20" stroke="#7F9486" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M10 21H17" stroke="#7F9486" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M29.5 10L16 26.5H25L22.5 38L36 21.5H27L29.5 10Z" fill="url(#satSetGold)" />
      <rect x="33" y="33" width="6" height="6" rx="1.5" fill="#34D399" />
    </svg>
  );
}

export function BrandMark({ size = 'sm', showTagline = false }: BrandMarkProps) {
  if (size === 'lg') {
    return (
      <div className="inline-flex items-center gap-3.5 select-none">
        <BrandIconSvg className="h-12 w-12 shrink-0" />
        <div className="text-left">
          <div className="font-display text-2xl font-extrabold tracking-tight leading-none text-[#F2F4EF]">
            <span>SAT</span>
            <span className="text-[#D4AF37] mx-0.5">-</span>
            <span>SET</span>
            <span className="text-[#D4AF37] mx-0.5">-</span>
            <span className="text-[#E6CB7A]">CAT</span>
          </div>
          {showTagline && (
            <div className="mt-1 font-mono text-[11px] tracking-wider text-[#B8C7BC]">
              CEPAT · PRESISI · SKD CPNS
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <BrandIconSvg className="h-7 w-7 shrink-0" />
      <span className="font-display text-lg font-extrabold tracking-tight text-[#F2F4EF]">
        <span>SAT</span>
        <span className="text-[#D4AF37]">-</span>
        <span>SET</span>
        <span className="text-[#D4AF37]">-</span>
        <span className="text-[#E6CB7A]">CAT</span>
      </span>
    </span>
  );
}
