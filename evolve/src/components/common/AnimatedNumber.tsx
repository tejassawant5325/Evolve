import { motion, useMotionValue, useTransform, animate } from 'motion/react'
import { useEffect } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'

interface AnimatedNumberProps {
  value: number
  className?: string
  duration?: number
}

/** Smoothly tweens a numeric display toward `value`; instant under reduced motion. */
export default function AnimatedNumber({
  value,
  className,
  duration = 0.5,
}: AnimatedNumberProps) {
  const reduced = usePrefersReducedMotion()
  const motionValue = useMotionValue(value)
  const display = useTransform(motionValue, (v) => Math.round(v).toLocaleString())

  useEffect(() => {
    const controls = animate(motionValue, value, {
      duration: reduced ? 0 : duration,
      ease: 'easeOut',
    })
    return () => controls.stop()
  }, [value, duration, reduced, motionValue])

  return <motion.span className={className}>{display}</motion.span>
}
