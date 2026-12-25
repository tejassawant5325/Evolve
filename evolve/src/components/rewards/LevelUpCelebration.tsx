import { useEffect } from 'react'
import { motion } from 'motion/react'
import { attributeName } from '../../services/rewards'
import type { Celebration } from '../../store/rewardStore'
import { RANKS } from '../../data/progressionConfig'
import { Icon } from '../common/Icon'
import { Button } from '../common/Button'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface LevelUpCelebrationProps {
  celebration: Celebration
  onClose: () => void
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  angle: (i / 14) * Math.PI * 2,
  distance: 90 + (i % 4) * 30,
  size: 3 + (i % 3),
  delay: (i % 5) * 0.08,
}))

function Sparkles({ reduced }: { reduced: boolean }) {
  if (reduced) return null
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {PARTICLES.map((p, i) => (
        <motion.span
          key={i}
          className="absolute left-1/2 top-1/2 rounded-full bg-accent"
          style={{ width: p.size, height: p.size }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{
            x: Math.cos(p.angle) * p.distance,
            y: Math.sin(p.angle) * p.distance,
            opacity: [0, 1, 0],
          }}
          transition={{ duration: 1.4, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

/** Blocking celebration modal for character level-ups and rank advances. */
export default function LevelUpCelebration({
  celebration,
  onClose,
}: LevelUpCelebrationProps) {
  const reduced = usePrefersReducedMotion()
  const { event, kind } = celebration
  const isRank = kind === 'rank'
  const newRank = RANKS.find((r) => r.name === event.newRank)

  useEffect(() => {
    const previousFocus = document.activeElement
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const levelsGained = event.newCharacterLevel - event.previousCharacterLevel
  const attrGained =
    event.newAttributeLevel - event.previousAttributeLevel

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.25 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebration-title"
        onClick={(e) => e.stopPropagation()}
        initial={reduced ? false : { opacity: 0, scale: 0.85, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 12 }}
        transition={
          reduced
            ? { duration: 0 }
            : { type: 'spring', stiffness: 260, damping: 22 }
        }
        className={`relative w-full max-w-md overflow-hidden rounded-2xl border border-accent/25 bg-surface px-8 py-10 text-center shadow-2xl ${
          isRank ? 'shadow-accent/10' : ''
        }`}
      >
        {/* subtle radial gold glow */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 0%, rgba(212,175,55,0.14), transparent 65%)',
          }}
          aria-hidden="true"
        />
        <Sparkles reduced={reduced} />

        <motion.div
          className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-accent/40 bg-surface-elevated text-accent"
          initial={reduced ? false : { scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
        >
          <Icon name="trophy" className="h-8 w-8" />
        </motion.div>

        <h2
          id="celebration-title"
          className="relative font-display text-3xl font-bold tracking-wide text-accent"
        >
          {isRank ? 'Rank Advanced!' : 'Level Up!'}
        </h2>

        <div className="relative mt-3 space-y-1.5 text-sm text-text-secondary">
          {isRank ? (
            <p className="text-base font-semibold text-text">
              {event.previousRank} → {event.newRank}
            </p>
          ) : (
            <p className="text-base font-semibold text-text">
              Level {event.previousCharacterLevel} → {event.newCharacterLevel}
              {levelsGained > 1 && (
                <span className="ml-2 text-xs font-normal text-accent">
                  +{levelsGained} levels
                </span>
              )}
            </p>
          )}
          <p>
            +{event.characterXP} XP earned
            {event.questTitle && (
              <span className="text-text-secondary"> · {event.questTitle}</span>
            )}
          </p>
          {attrGained > 0 && (
            <p className="text-accent-secondary">
              {attributeName(event.primaryAttribute)} Level{' '}
              {event.previousAttributeLevel} → {event.newAttributeLevel}
            </p>
          )}
          {isRank && newRank && (
            <p className="pt-1 text-xs italic text-text-secondary">
              {newRank.description}
            </p>
          )}
        </div>

        <p className="relative mt-4 text-sm text-text-secondary">
          {isRank
            ? 'A new chapter of your legend begins.'
            : 'The journey continues — keep going.'}
        </p>

        <div className="relative mt-7">
          <Button onClick={onClose} className="w-full" autoFocus>
            Continue Journey
          </Button>
        </div>
      </motion.div>
    </motion.div>
  )
}
