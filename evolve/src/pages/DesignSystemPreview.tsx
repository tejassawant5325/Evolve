import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { Card } from '../components/common/Card'
import { ProgressBar } from '../components/common/ProgressBar'

const colors = [
  { name: 'Background', token: 'bg-bg', className: 'bg-bg', text: 'text-text' },
  { name: 'Surface', token: 'bg-surface', className: 'bg-surface', text: 'text-text' },
  { name: 'Elevated', token: 'bg-surface-elevated', className: 'bg-surface-elevated', text: 'text-text' },
  { name: 'Accent', token: 'bg-accent', className: 'bg-accent', text: 'text-bg' },
  { name: 'Accent Secondary', token: 'bg-accent-secondary', className: 'bg-accent-secondary', text: 'text-bg' },
  { name: 'Text', token: 'text-text', className: 'bg-text', text: 'text-bg' },
  { name: 'Text Secondary', token: 'text-text-secondary', className: 'bg-text-secondary', text: 'text-bg' },
  { name: 'Border', token: 'border-border', className: 'bg-border', text: 'text-text' },
  { name: 'Success', token: 'bg-success', className: 'bg-success', text: 'text-bg' },
  { name: 'Warning', token: 'bg-warning', className: 'bg-warning', text: 'text-bg' },
  { name: 'Error', token: 'bg-error', className: 'bg-error', text: 'text-bg' },
]

const badges = [
  { variant: 'default', label: 'Default' },
  { variant: 'success', label: 'Success' },
  { variant: 'warning', label: 'Warning' },
  { variant: 'achievement', label: 'Achievement' },
] as const

export function DesignSystemPreview() {
  return (
    <div className="mx-auto w-full max-w-5xl px-6 py-12 sm:px-10">
      {/* Header */}
      <header className="mb-14 text-center">
        <Badge variant="achievement">Design System</Badge>
        <h1 className="font-display mt-4 text-display font-bold text-text">
          EVOLVE
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-body text-text-secondary">
          A dark, cinematic interface for a personal development RPG — muted
          gold accents, layered surfaces, and restrained gamification.
        </p>
      </header>

      {/* Colors */}
      <section className="mb-14" aria-labelledby="colors-heading">
        <h2 id="colors-heading" className="text-heading mb-4 font-semibold text-text">
          Color Palette
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {colors.map((color) => (
            <Card key={color.token} className="!p-0 overflow-hidden">
              <div className={`h-16 ${color.className}`} />
              <div className="p-3">
                <p className="text-small font-medium text-text">{color.name}</p>
                <p className="text-caption text-text-secondary">{color.token}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="mb-14" aria-labelledby="typography-heading">
        <h2 id="typography-heading" className="text-heading mb-4 font-semibold text-text">
          Typography
        </h2>
        <Card>
          <div className="space-y-4">
            <p className="text-display font-display font-bold text-text">
              Display — The Legend Begins
            </p>
            <p className="text-title font-semibold text-text">
              Title — Daily Quest Complete
            </p>
            <p className="text-heading font-semibold text-text">
              Heading — Character Attributes
            </p>
            <p className="text-body text-text">
              Body — Your journey continues. Complete quests, gain experience,
              and evolve into the hero you're meant to be.
            </p>
            <p className="text-small text-text-secondary">
              Small — Secondary information and descriptions.
            </p>
            <p className="text-caption uppercase tracking-wider text-text-secondary">
              Caption — Metadata and labels
            </p>
          </div>
        </Card>
      </section>

      {/* Buttons */}
      <section className="mb-14" aria-labelledby="buttons-heading">
        <h2 id="buttons-heading" className="text-heading mb-4 font-semibold text-text">
          Buttons
        </h2>
        <Card>
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="md">Medium</Button>
              <Button variant="primary" size="lg">Large</Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Cards */}
      <section className="mb-14" aria-labelledby="cards-heading">
        <h2 id="cards-heading" className="text-heading mb-4 font-semibold text-text">
          Cards
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <h3 className="text-heading font-semibold text-text">Default Card</h3>
            <p className="mt-2 text-small text-text-secondary">
              Surface background with a subtle border and soft shadow.
            </p>
          </Card>
          <Card variant="elevated">
            <h3 className="text-heading font-semibold text-text">Elevated Card</h3>
            <p className="mt-2 text-small text-text-secondary">
              Raised surface for emphasis — modals, featured content.
            </p>
          </Card>
        </div>
      </section>

      {/* Badges */}
      <section className="mb-14" aria-labelledby="badges-heading">
        <h2 id="badges-heading" className="text-heading mb-4 font-semibold text-text">
          Badges
        </h2>
        <Card>
          <div className="flex flex-wrap gap-3">
            {badges.map((badge) => (
              <Badge key={badge.variant} variant={badge.variant}>
                {badge.label}
              </Badge>
            ))}
          </div>
        </Card>
      </section>

      {/* Progress Bars */}
      <section className="mb-14" aria-labelledby="progress-heading">
        <h2 id="progress-heading" className="text-heading mb-4 font-semibold text-text">
          Progress Bars
        </h2>
        <Card>
          <div className="space-y-6">
            <ProgressBar
              label="Level 12 — 2,450 / 5,000 XP"
              value={2450}
              max={5000}
              variant="xp"
              showValue={false}
            />
            <ProgressBar
              label="Strength"
              value={7}
              max={10}
              variant="attribute"
              showValue
            />
            <ProgressBar
              label="Discipline"
              value={4}
              max={10}
              variant="attribute"
              showValue
            />
            <ProgressBar
              label="Empty quest"
              value={0}
              max={100}
              variant="xp"
            />
          </div>
        </Card>
      </section>

      {/* Spacing */}
      <section className="mb-14" aria-labelledby="spacing-heading">
        <h2 id="spacing-heading" className="text-heading mb-4 font-semibold text-text">
          Spacing Scale
        </h2>
        <Card>
          <div className="flex flex-wrap items-end gap-4">
            {[1, 2, 4, 6, 8, 12].map((step) => (
              <div key={step} className="flex flex-col items-center gap-2">
                <div
                  className="bg-accent-secondary/60"
                  style={{
                    width: `${step * 4}px`,
                    height: `${step * 4}px`,
                  }}
                />
                <span className="text-caption text-text-secondary">
                  {step * 4}px
                </span>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  )
}
