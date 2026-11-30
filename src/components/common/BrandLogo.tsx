interface BrandLogoProps {
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function BrandLogo({ showText = true, size = 'md' }: BrandLogoProps) {
  const iconDimensions =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`relative flex ${iconDimensions} shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-gradient-to-br from-amber-700 via-amber-800 to-stone-900 p-1.5 text-amber-200 shadow-md shadow-black/40`}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          {/* Гільдійський щит */}
          <path
            d="M16 3L26 8V16.5C26 22.6 21.6 27.2 16 29C10.4 27.2 6 22.6 6 16.5V8L16 3Z"
            fill="#1C130C"
            stroke="#FBBF24"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Клинок меча */}
          <path
            d="M16 7.5V22.5M12 12H20"
            stroke="#FDE68A"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Сургучева печатка внизу щита */}
          <circle cx="16" cy="22.5" r="2.7" fill="#B91C1C" stroke="#FDE68A" strokeWidth="1" />
        </svg>
      </span>

      {showText && (
        <span className={`font-medieval font-bold tracking-wide ${textSize}`}>
          Quest<span className="text-amber-600 dark:text-amber-400">Log</span>
        </span>
      )}
    </span>
  );
}