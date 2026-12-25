import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useRewardStore } from '../../store/rewardStore'
import type { RewardToast } from '../../store/rewardStore'
import { Icon } from '../common/Icon'
import { attributeById } from '../../data/attributes'

const toneStyles: Record<RewardToast['tone'], string> = {
  success: 'border-success/40',
  attribute: 'border-accent-secondary/50',
  reversal: 'border-border',
  info: 'border-border',
}

const toneIcon: Record<RewardToast['tone'], 'check' | 'trophy' | 'close'> = {
  success: 'check',
  attribute: 'trophy',
  reversal: 'close',
  info: 'check',
}

function ToastItem({ toast }: { toast: RewardToast }) {
  const dismissToast = useRewardStore((s) => s.dismissToast)

  useEffect(() => {
    const ms = toast.durationMs ?? 2800
    const timer = setTimeout(() => dismissToast(toast.id), ms)
    return () => clearTimeout(timer)
  }, [toast.id, toast.durationMs, dismissToast])

  const attr = toast.attributeId ? attributeById(toast.attributeId) : undefined

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex w-80 items-start gap-3 rounded-lg border ${toneStyles[toast.tone]} bg-surface-elevated px-4 py-3 shadow-lg`}
    >
      <span
        className={`mt-0.5 shrink-0 ${
          toast.tone === 'attribute'
            ? 'text-accent-secondary'
            : toast.tone === 'reversal'
              ? 'text-text-secondary'
              : 'text-success'
        }`}
      >
        <Icon name={toneIcon[toast.tone]} className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text">{toast.title}</p>
        {toast.message && (
          <p className="mt-0.5 truncate text-xs text-text-secondary">
            {toast.message}
          </p>
        )}
        {toast.xpDelta !== undefined && (
          <p className="mt-1 text-xs font-medium">
            <span className={toast.xpDelta >= 0 ? 'text-accent' : 'text-text-secondary'}>
              {toast.xpDelta >= 0 ? '+' : ''}
              {toast.xpDelta} XP
            </span>
            {attr && <span className="text-text-secondary"> · {attr.name}</span>}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismissToast(toast.id)}
        aria-label="Dismiss notification"
        className="shrink-0 rounded p-1 text-text-secondary transition-colors hover:text-text focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Icon name="close" className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  )
}

/** Fixed toast stack; mounted once in the app shell. */
export default function RewardToasts() {
  const toasts = useRewardStore((s) => s.toasts)
  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} />
        ))}
      </AnimatePresence>
    </div>
  )
}
