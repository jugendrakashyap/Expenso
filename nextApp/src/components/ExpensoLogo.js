export default function ExpensoLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Expenso logo"
    >
      <defs>
        <clipPath id="ex-clip">
          <rect width="48" height="48" rx="13" />
        </clipPath>
      </defs>

      {/* ── LIGHT MODE: black bg, white ink ── */}
      <g className="dark:hidden">
        {/* Background */}
        <rect width="48" height="48" rx="13" fill="#000000" />

        {/* Subtle diagonal stripe texture */}
        <g clipPath="url(#ex-clip)" opacity="0.04">
          {[-8, 0, 8, 16, 24, 32, 40, 48, 56].map((offset, i) => (
            <line
              key={i}
              x1={offset} y1="0"
              x2={offset + 48} y2="48"
              stroke="white" strokeWidth="4"
            />
          ))}
        </g>

        {/* Bold "E" lettermark — left side */}
        <g stroke="white" strokeLinecap="round" strokeLinejoin="round">
          {/* Vertical spine */}
          <line x1="11" y1="10" x2="11" y2="38" strokeWidth="3.5" />
          {/* Top arm */}
          <line x1="11" y1="10" x2="26" y2="10" strokeWidth="3.5" />
          {/* Middle arm — slightly shorter for classic E proportion */}
          <line x1="11" y1="24" x2="22" y2="24" strokeWidth="3.5" />
          {/* Bottom arm */}
          <line x1="11" y1="38" x2="26" y2="38" strokeWidth="3.5" />
        </g>

        {/* Four module dots — right side, representing life sections */}
        {/* Top-left dot: Budget 💰 */}
        <circle cx="33" cy="15" r="3.5" fill="white" />
        {/* Top-right dot: Study 🖥 */}
        <circle cx="41" cy="15" r="3.5" fill="white" opacity="0.5" />
        {/* Bottom-left dot: Kitchen 👨‍🍳 */}
        <circle cx="33" cy="24" r="3.5" fill="white" opacity="0.75" />
        {/* Bottom-right dot: Contacts 👤 */}
        <circle cx="41" cy="24" r="3.5" fill="white" opacity="0.35" />
        {/* Extra row */}
        <circle cx="33" cy="33" r="3.5" fill="white" opacity="0.5" />
        <circle cx="41" cy="33" r="3.5" fill="white" opacity="0.2" />

        {/* Connecting line from E to dots — subtle link */}
        <line x1="27" y1="24" x2="30" y2="24" stroke="white" strokeWidth="1.2" strokeOpacity="0.3" strokeLinecap="round" />
      </g>

      {/* ── DARK MODE: white bg, black ink ── */}
      <g className="hidden dark:block">
        {/* Background */}
        <rect width="48" height="48" rx="13" fill="#ffffff" />
        <rect width="48" height="48" rx="13" stroke="#000" strokeWidth="1.5" fill="none" />

        {/* Subtle diagonal stripe texture */}
        <g clipPath="url(#ex-clip)" opacity="0.04">
          {[-8, 0, 8, 16, 24, 32, 40, 48, 56].map((offset, i) => (
            <line
              key={i}
              x1={offset} y1="0"
              x2={offset + 48} y2="48"
              stroke="black" strokeWidth="4"
            />
          ))}
        </g>

        {/* Bold "E" lettermark */}
        <g stroke="black" strokeLinecap="round" strokeLinejoin="round">
          <line x1="11" y1="10" x2="11" y2="38" strokeWidth="3.5" />
          <line x1="11" y1="10" x2="26" y2="10" strokeWidth="3.5" />
          <line x1="11" y1="24" x2="22" y2="24" strokeWidth="3.5" />
          <line x1="11" y1="38" x2="26" y2="38" strokeWidth="3.5" />
        </g>

        {/* Four module dots */}
        <circle cx="33" cy="15" r="3.5" fill="black" />
        <circle cx="41" cy="15" r="3.5" fill="black" opacity="0.5" />
        <circle cx="33" cy="24" r="3.5" fill="black" opacity="0.75" />
        <circle cx="41" cy="24" r="3.5" fill="black" opacity="0.35" />
        <circle cx="33" cy="33" r="3.5" fill="black" opacity="0.5" />
        <circle cx="41" cy="33" r="3.5" fill="black" opacity="0.2" />

        <line x1="27" y1="24" x2="30" y2="24" stroke="black" strokeWidth="1.2" strokeOpacity="0.3" strokeLinecap="round" />
      </g>
    </svg>
  );
}
