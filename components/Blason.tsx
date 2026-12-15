export function Blason({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 34"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <path
        d="M16 2 L28 5.8 V16.2 C28 24.1 22.8 29.2 16 31.8 C9.2 29.2 4 24.1 4 16.2 V5.8 Z"
        fill="#fbf7ef"
        stroke="#6f2620"
        strokeWidth="1.5"
      />
      <path
        d="M16 4.6 L25.6 7.6 V16 C25.6 22.4 21.3 26.8 16 29 C10.7 26.8 6.4 22.4 6.4 16 V7.6 Z"
        stroke="#cbbca3"
        strokeWidth="0.85"
      />
      <path
        d="M16 24.5 V13 M16 17.5 C13.4 16.5 11.4 14.8 10.8 12.2 M16 16 C18.6 15 20.6 13.3 21.2 10.9 M13 24.5 H19"
        stroke="#6f2620"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="10.8" cy="11.6" r="1.35" fill="#2f5a3b" />
      <circle cx="16" cy="10.6" r="1.5" fill="#6f2620" />
      <circle cx="21.2" cy="10.4" r="1.35" fill="#2f5a3b" />
    </svg>
  )
}
