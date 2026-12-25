import type { XPTransaction } from '../../types'
import { attributeById } from '../../data/attributes'
import { recentTransactions } from '../../services/xp'
import { Icon } from '../common/Icon'

interface XPTransactionHistoryProps {
  transactions: XPTransaction[]
  limit?: number
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

export function XPTransactionHistory({
  transactions,
  limit = 8,
}: XPTransactionHistoryProps) {
  const entries = recentTransactions(transactions, limit)

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface-elevated text-text-secondary">
          <Icon name="bolt" className="h-5 w-5" />
        </span>
        <p className="text-small text-text-secondary">
          No XP transactions yet — complete a quest to earn XP.
        </p>
      </div>
    )
  }

  return (
    <ul className="divide-y divide-border">
      {entries.map((entry) => {
        const isReward = entry.transactionType === 'reward'
        const attribute = attributeById(entry.primaryAttribute)
        return (
          <li
            key={entry.id}
            className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
          >
            <span
              className={[
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                isReward
                  ? 'border-accent/30 bg-accent/10 text-accent'
                  : 'border-error/30 bg-error/10 text-error',
              ].join(' ')}
            >
              <Icon name="bolt" className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-small text-text">
                {entry.questTitleSnapshot}
              </p>
              <p className="text-caption text-text-secondary">
                {isReward ? 'Quest reward' : 'Reversal'}
                {attribute ? ` · ${attribute.name}` : ''} ·{' '}
                {dateFormatter.format(new Date(entry.createdAt))}
              </p>
            </div>
            <span
              className={[
                'shrink-0 text-small font-semibold tabular-nums',
                isReward ? 'text-accent' : 'text-error',
              ].join(' ')}
            >
              {isReward ? '+' : '−'}
              {Math.abs(entry.characterXPDelta)} XP
            </span>
          </li>
        )
      })}
    </ul>
  )
}
