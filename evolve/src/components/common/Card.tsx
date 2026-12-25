import type { HTMLAttributes, ReactNode } from 'react'

type CardVariant = 'default' | 'elevated'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  children: ReactNode
}

const variantClasses: Record<CardVariant, string> = {
  default: 'bg-surface border border-border shadow-card',
  elevated: 'bg-surface-elevated border border-border shadow-elevated',
}

export function Card({
  variant = 'default',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-lg p-6',
        variantClasses[variant],
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
