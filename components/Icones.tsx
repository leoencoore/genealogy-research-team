export function IconeLoupe({ taille = 15 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.6" />
      <path d="M13.2 13.2L17.2 17.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconeFermer({ taille = 15 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function IconeLienExterne({ taille = 13 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M9.5 2.5H13.5V6.5M13.2 2.8L7.5 8.5M6.5 3.5H3.5C2.95 3.5 2.5 3.95 2.5 4.5V12.5C2.5 13.05 2.95 13.5 3.5 13.5H11.5C12.05 13.5 12.5 13.05 12.5 12.5V9.5"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IconeActe({ taille = 14 }: { taille?: number }) {
  return (
    <svg width={taille} height={taille} viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M4 2.5H10.8L14 5.7V15.5H4V2.5Z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path d="M10.5 2.5V6H14" stroke="currentColor" strokeWidth="1.25" />
      <path d="M6.5 9.5H11.5M6.5 12H10.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function IconeOeil({ ouvert, taille = 16 }: { ouvert: boolean; taille?: number }) {
  return ouvert ? (
    <svg width={taille} height={taille} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M2 10C3.8 6.3 6.7 4.5 10 4.5C13.3 4.5 16.2 6.3 18 10C16.2 13.7 13.3 15.5 10 15.5C6.7 15.5 3.8 13.7 2 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ) : (
    <svg width={taille} height={taille} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M3 3L17 17M8.3 8.4C7.8 8.8 7.5 9.4 7.5 10C7.5 11.4 8.6 12.5 10 12.5C10.6 12.5 11.2 12.2 11.6 11.7M5.2 5.5C3.8 6.6 2.7 8.1 2 10C3.8 13.7 6.7 15.5 10 15.5C11.5 15.5 12.9 15.1 14.2 14.3M9.5 4.6C9.7 4.5 9.8 4.5 10 4.5C13.3 4.5 16.2 6.3 18 10C17.4 11.2 16.7 12.2 15.8 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}
