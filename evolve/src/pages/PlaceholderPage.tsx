import { Card } from '../components/common/Card'
import { Icon } from '../components/common/Icon'

interface PlaceholderPageProps {
  title: string
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-title font-display font-bold text-text">{title}</h1>
      <Card className="mt-6">
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
            <Icon name="clock" className="h-6 w-6" />
          </span>
          <p className="text-heading font-semibold text-text">
            This page is coming soon
          </p>
          <p className="max-w-sm text-small text-text-secondary">
            The {title.toLowerCase()} section hasn't been built yet. Check back
            in a future phase of EVOLVE.
          </p>
        </div>
      </Card>
    </div>
  )
}
