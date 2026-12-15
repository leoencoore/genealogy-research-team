export function Sceau({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" className={className} fill="none">
      <circle cx="36" cy="36" r="32" fill="#fbf7ef" stroke="#6f2620" strokeWidth="1.5" />
      <circle cx="36" cy="36" r="27.5" stroke="#cbbca3" strokeWidth="0.9" strokeDasharray="2 2" />
      <path
        d="M36 52 V28 M36 39 C30 37 25.5 33 24 27.5 M36 36 C42 34 46.5 30 48 24.8 M29.5 52 H42.5"
        stroke="#6f2620"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="24" cy="26.5" r="2.2" fill="#2f5a3b" />
      <circle cx="36" cy="24" r="2.5" fill="#6f2620" />
      <circle cx="48" cy="24" r="2.2" fill="#2f5a3b" />
    </svg>
  )
}
