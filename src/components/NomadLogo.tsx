interface NomadLogoProps {
  compact?: boolean;
  onDark?: boolean;
}

export function NomadLogo({ compact = false, onDark = false }: NomadLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={compact ? 30 : 36}
        height={compact ? 30 : 36}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="9"
          fill={onDark ? 'rgba(17, 22, 34, 0.72)' : '#101524'}
          stroke={onDark ? 'rgba(247, 242, 233, 0.32)' : 'rgba(217, 93, 36, 0.45)'}
          strokeWidth="1.5"
        />
        <path
          d="M18 6.5C12.7 6.5 9.5 10.7 9.5 16.5V28H13.8V16.9C13.8 13.3 15.6 10.9 18 10.9C20.4 10.9 22.2 13.3 22.2 16.9V28H26.5V16.5C26.5 10.7 23.3 6.5 18 6.5Z"
          fill="#d95d24"
        />
        <path
          d="M18 12.6L19.4 16L22.8 17.4L19.4 18.8L18 22.2L16.6 18.8L13.2 17.4L16.6 16L18 12.6Z"
          fill="#fbf8f3"
        />
      </svg>

      <div className="min-w-0">
        <div
          className={`font-display font-bold leading-none tracking-tight ${
            compact ? 'text-lg' : 'text-lg sm:text-xl'
          } ${onDark ? 'text-[#f5efe6]' : 'text-slate-900 dark:text-white'}`}
        >
          Nomad
        </div>
        {!compact && (
          <div
            className={`text-[11px] font-medium mt-0.5 hidden sm:block ${
              onDark ? 'text-[#f5efe6]/70' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            India&rsquo;s Diversity &bull; Hidden Gems &bull; Real Routes
          </div>
        )}
      </div>
    </div>
  );
}
