import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion'

import type { MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'

import type { Material } from '../../../types/material'

import FloatingMaterial from './FloatingMaterial'
import HeroStatistics from './HeroStatistics/HeroStatistics'

import { getHeroSamples } from './heroSamples'
import { headingReveal } from './heroAnimations'

import styles from './CollectionHero.module.css'

interface CollectionHeroProps {
  materials: Material[]
  activeBrand: string
}

export default function CollectionHero({
  materials,
  activeBrand,
}: CollectionHeroProps) {
  const { t } = useTranslation()

  const reduceMotion = useReducedMotion()

  const samples = getHeroSamples(materials, activeBrand)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)

  const mouseX = useSpring(rawX, {
    stiffness: 40,
    damping: 22,
    mass: 1.4,
  })

  const mouseY = useSpring(rawY, {
    stiffness: 40,
    damping: 22,
    mass: 1.4,
  })

  function handleMouseMove(event: MouseEvent<HTMLElement>) {
    if (reduceMotion) return

    const bounds = event.currentTarget.getBoundingClientRect()

    rawX.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1)

    rawY.set(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
  }

  function handleMouseLeave() {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <header
      className={styles.hero}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* LEFT COLUMN */}

      <motion.div
        className={styles.content}
        variants={headingReveal}
        initial={reduceMotion ? false : 'hidden'}
        animate="visible"
      >
        <span className={styles.eyebrow}>{t('catalogue.eyebrow')}</span>

        <h1 className={styles.title}>{t('catalogue.title')}</h1>

        <p className={styles.description}>{t('catalogue.description')}</p>

        <HeroStatistics materials={materials} activeBrand={activeBrand} />
      </motion.div>

      {/* RIGHT COLUMN */}

      <div className={styles.materialStage} aria-hidden="true">
        <div className={styles.ambientLight} />

        {samples.length > 0 && <div className={styles.groundShadow} />}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeBrand}
            className={styles.sampleGroup}
            initial={false}
            exit={{
              opacity: reduceMotion ? 1 : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
            }}
          >
            {samples.map((sample, index) => (
              <FloatingMaterial
                key={sample.id}
                sample={sample}
                index={index}
                mouseX={mouseX}
                mouseY={mouseY}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </header>
  )
}
