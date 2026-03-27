export default function ExpensoLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Expenso logo"
    >
      {/* Light mode: white bg + black border. Dark mode: black bg + white border */}
      <rect
        width="44"
        height="44"
        rx="12"
        className="fill-white dark:fill-black stroke-black dark:stroke-white"
        strokeWidth="2"
      />

      {/* Trend line — subtle background detail */}
      <polyline
        points="6,34 14,26 20,30 30,18 38,12"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-black/10 dark:stroke-white/10"
        fill="none"
      />

      {/* ₹ symbol — black in light, white in dark */}
      {/* Top horizontal bar */}
      <line x1="14" y1="13" x2="30" y2="13" strokeWidth="2.5" strokeLinecap="round" className="stroke-black dark:stroke-white" />
      {/* Middle horizontal bar */}
      <line x1="14" y1="19" x2="30" y2="19" strokeWidth="2.5" strokeLinecap="round" className="stroke-black dark:stroke-white" />
      {/* Vertical stem */}
      <line x1="18" y1="13" x2="18" y2="32" strokeWidth="2.5" strokeLinecap="round" className="stroke-black dark:stroke-white" />
      {/* Diagonal slash */}
      <line x1="30" y1="19" x2="18" y2="32" strokeWidth="2.5" strokeLinecap="round" className="stroke-black dark:stroke-white" />
      {/* Arch curve of ₹ */}
      <path
        d="M18 13 Q30 13 30 16 Q30 19 18 19"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
        className="stroke-black dark:stroke-white"
      />
    </svg>
  );
}
