import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion'

import { useEffect, useState } from 'react'

interface AnimatedCounterProps {
  value: number
  duration?: number
  delay?: number
  minimumDigits?: number
}

export default function AnimatedCounter({
  value,
  duration = 1.9,
  delay = 0,
  minimumDigits = 2,
}: AnimatedCounterProps) {
  const reduceMotion = useReducedMotion()

  const count = useMotionValue(0)

  const [displayValue, setDisplayValue] = useState(0)

  useMotionValueEvent(count, 'change', (latest) => {
    setDisplayValue(Math.round(latest))
  })

  useEffect(() => {
    if (reduceMotion) {
      count.set(value)
      return
    }

    count.set(0)

    const animation = animate(count, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    })

    return () => animation.stop()
  }, [value, duration, delay, count, reduceMotion])

  return (
    <span>
      <span aria-hidden="true">
        {String(displayValue).padStart(minimumDigits, '0')}
      </span>

      <span
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          padding: 0,
          margin: -1,
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </span>
    </span>
  )
}
