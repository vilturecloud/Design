import { motion, useTransform, useReducedMotion } from 'framer-motion'

import type { MotionValue } from 'framer-motion'

import { useState } from 'react'

import type { HeroSample } from './heroSamples'

import { floatingProfiles, materialReveal } from './heroAnimations'

import styles from './CollectionHero.module.css'

interface FloatingMaterialProps {
  sample: HeroSample
  index: number
  mouseX: MotionValue<number>
  mouseY: MotionValue<number>
}

export default function FloatingMaterial({
  sample,
  index,
  mouseX,
  mouseY,
}: FloatingMaterialProps) {
  const reduceMotion = useReducedMotion()

  const [failed, setFailed] = useState(false)

  const profile = floatingProfiles[index % floatingProfiles.length]

  const depth = [8, 4, 5][index % 3]

  const parallaxX = useTransform(mouseX, [-1, 1], [-depth, depth])

  const parallaxY = useTransform(mouseY, [-1, 1], [-depth / 2, depth / 2])

  if (failed) return null

  return (
    <div className={`${styles.materialSlot} ${styles[`position${index}`]}`}>
      <motion.div
        className={styles.parallaxLayer}
        style={
          reduceMotion
            ? {}
            : {
                x: parallaxX,
                y: parallaxY,
              }
        }
      >
        <motion.div
          className={styles.revealLayer}
          custom={index}
          variants={materialReveal}
          initial={reduceMotion ? false : 'hidden'}
          animate="visible"
          exit={reduceMotion ? undefined : 'exit'}
        >
          <motion.div
            className={styles.floatingLayer}
            initial={{
              rotate: profile.rotation,
              y: 0,
            }}
            animate={
              reduceMotion
                ? {
                    rotate: profile.rotation,
                    y: 0,
                  }
                : {
                    y: [0, -profile.amplitude, 0],
                    rotate: [
                      profile.rotation,
                      profile.rotation + profile.sway,
                      profile.rotation,
                    ],
                  }
            }
            transition={{
              duration: reduceMotion ? 0 : profile.duration,
              delay: reduceMotion ? 0 : 2 + index * 0.24,
              repeat: reduceMotion ? 0 : Infinity,
              ease: 'easeInOut',
            }}
          >
            <div className={styles.materialTile}>
              <img
                src={sample.image}
                alt=""
                draggable={false}
                decoding="async"
                onError={() => setFailed(true)}
              />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  )
}
