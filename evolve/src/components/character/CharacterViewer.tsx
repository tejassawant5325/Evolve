interface CharacterViewerProps {
  name: string
  className?: string
}

/**
 * Placeholder stage for the character visual.
 * Swap the inner SVG for a 3D viewer (e.g. React Three Fiber) later —
 * the surrounding frame, glow and platform are already in place.
 */
export function CharacterViewer({ name, className = '' }: CharacterViewerProps) {
  return (
    <div
      className={[
        'relative flex aspect-[4/5] w-full items-end justify-center overflow-hidden',
        'rounded-lg border border-border bg-gradient-to-b from-[#17181d] via-surface to-bg',
        className,
      ].join(' ')}
      role="img"
      aria-label={`${name} character viewer placeholder`}
    >
      {/* Ambient glow behind the character */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/3 h-3/4 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
        aria-hidden="true"
      />

      {/* Character silhouette placeholder */}
      <svg
        viewBox="0 0 200 260"
        className="relative z-10 h-[85%] w-auto text-text-secondary"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {/* Hooded head */}
        <circle cx="100" cy="52" r="20" />
        <path d="M82 46c-4 10-4 22 2 30" opacity="0.6" />
        {/* Shoulders and robe */}
        <path d="M58 220c0-52 16-84 42-88 26 4 42 36 42 88" />
        <path d="M100 132v88" opacity="0.5" />
        <path d="M74 168c10 8 42 8 52 0" opacity="0.6" />
        {/* Staff */}
        <path d="M152 216V84" />
        <circle cx="152" cy="76" r="7" className="text-accent" stroke="currentColor" />
        <path d="M152 60v-10M140 76h-10M164 76h10" className="text-accent" opacity="0.7" />
      </svg>

      {/* Platform */}
      <div
        className="absolute inset-x-8 bottom-6 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-4 left-1/2 h-3 w-40 -translate-x-1/2 rounded-[50%] bg-black/50 blur-md"
        aria-hidden="true"
      />
    </div>
  )
}
