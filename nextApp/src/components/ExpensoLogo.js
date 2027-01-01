export default function ExpensoLogo({ size = 44, className = '' }) {
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label="Expenso logo"
    >
      <img
        src="/icon/logo_black.png"
        alt="Expenso logo"
        width={size}
        height={size}
        className="w-full h-full object-contain dark:hidden"
        draggable={false}
      />
      <img
        src="/icon/logo_white.png"
        alt="Expenso logo"
        width={size}
        height={size}
        className="w-full h-full object-contain hidden dark:block"
        draggable={false}
      />
    </span>
  );
}
