export function Logo({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <defs>
        <linearGradient id="camet-g" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5B8CFF" />
          <stop offset="1" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#camet-g)" fillOpacity="0.12" stroke="url(#camet-g)" strokeOpacity="0.6" />
      <path d="M10 20.5c0-4 2.8-7 6.6-7 2 0 3.6.8 4.7 2.2" stroke="url(#camet-g)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="22.5" cy="11.5" r="1.6" fill="url(#camet-g)" />
    </svg>
  );
}
