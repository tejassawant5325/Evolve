interface ProgressBarProps {
  value: number
  max?: number
  variant?: 'xp' | 'attribute'
  label?: string
  ariaLabel?: string
  showValue?: boolean
  className?: string
}

const variantClasses = {
  xp: 'bg-accent',
  attribute: 'bg-accent-secondary',
} as const

export function ProgressBar({
  value,
  max = 100,
  variant = 'xp',
  label,
  ariaLabel,
  showValue = false,
  className = '',
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? (clamped / max) * 100 : 0

  return (
    <div className={['w-full', className].join(' ')}>
      {(label || showValue) && (
        <div className="mb-1.5 flex items-center justify-between text-small">
          {label ? (
            <span className="text-text-secondary">{label}</span>
          ) : (
            <span />
          )}
          {showValue && (
            <span className="text-text-secondary tabular-nums">
              {clamped}/{max}
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label ?? ariaLabel}
        className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated"
      >
        <div
          className={[
            'h-full rounded-full transition-[width] duration-(--duration-slow) ease-(--ease-out-soft)',
            variantClasses[variant],
          ].join(' ')}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
