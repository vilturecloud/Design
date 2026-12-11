import type { Variants } from 'framer-motion'

export const cinematicEase = [0.16, 1, 0.3, 1] as const

// Valentino muncul terakhir sebagai focal point.
const revealDelays = [0.55, 0.1, 0.3]

export const materialReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 280,
    scale: 0.94,
    rotate: 0,
  },

  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,

    transition: {
      duration: 1.9,
      delay: revealDelays[index] ?? 0,
      ease: [...cinematicEase],
    },
  }),

  exit: {
    opacity: 0,
    y: 60,
    scale: 0.97,

    transition: {
      duration: 0.35,
      ease: 'easeInOut',
    },
  },
}

export const floatingProfiles = [
  // Valentino — Main material
  {
    rotation: 0,
    amplitude: 12,
    sway: 0,
    duration: 7.5,
  },

  // Roman — Back left
  {
    rotation: 0,
    amplitude: 7,
    sway: 0,
    duration: 9,
  },

  // Niro — Back right
  {
    rotation: 0,
    amplitude: 9,
    sway: 0,
    duration: 8.5,
  },
]

export const headingReveal: Variants = {
  hidden: {
    opacity: 0,
    x: -18,
  },

  visible: {
    opacity: 1,
    x: 0,

    transition: {
      duration: 1.3,
      ease: [...cinematicEase],
    },
  },
}
