import { AnimatePresence } from 'motion/react'
import { useRewardStore } from '../../store/rewardStore'
import RewardToasts from './RewardToasts'
import LevelUpCelebration from './LevelUpCelebration'

/**
 * Global reward presentation layer. Mounted once in the app shell so
 * feedback works from every page. Reads only the transient reward store.
 */
export default function RewardHost() {
  const celebration = useRewardStore((s) => s.celebration)
  const dismissCelebration = useRewardStore((s) => s.dismissCelebration)

  return (
    <>
      <RewardToasts />
      <AnimatePresence>
        {celebration && (
          <LevelUpCelebration
            key={celebration.event.id}
            celebration={celebration}
            onClose={dismissCelebration}
          />
        )}
      </AnimatePresence>
    </>
  )
}
