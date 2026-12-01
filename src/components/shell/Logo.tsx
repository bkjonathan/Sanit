/** Stacked-layers mark. Colours are theme tokens. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={30}
      height={30}
      viewBox="0 0 30 30"
      className={`shrink-0 ${className}`}
    >
      <path
        d="M15 3l10 5-10 5-10-5z"
        fill="var(--accent)"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <path
        d="M5 13l10 5 10-5M5 18l10 5 10-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  );
}
