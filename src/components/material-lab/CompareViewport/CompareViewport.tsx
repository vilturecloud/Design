import { useTranslation } from 'react-i18next'

import { ChevronLeft, ChevronRight } from 'lucide-react'

import type { RoomTemplate, MaterialLabState } from '../../../types/materialLab'

import { materials } from '../../../data/materials'

import { getMaterialTexture } from '../../../utils/material-lab/textureRegistry'

import { getSurfaceCalibration } from '../../../utils/material-lab/surfaceCalibration'

import TextureRenderer from '../TextureRenderer/TextureRenderer'

import styles from './CompareViewport.module.css'

interface CompareViewportProps {
  room: RoomTemplate

  reference: MaterialLabState['surfaces']

  split: number

  onSplitChange: (value: number) => void
}

export default function CompareViewport({
  room,
  reference,
  split,
  onSplitChange,
}: CompareViewportProps) {
  const { t } = useTranslation()

  if (!room.imageUrl) return null

  const baseUrl = room.imageUrl

  return (
    <div className={styles.comparison}>
      {/* VERSION A — SAVED REFERENCE */}

      <div
        className={styles.reference}
        style={{
          clipPath: `inset(0 ${100 - split}% 0 0)`,
        }}
      >
        <img
          src={baseUrl}
          className={styles.baseImage}
          alt=""
          draggable={false}
        />

        {room.surfaces.map((surface) => {
          const assignment = reference[surface.id]

          if (!assignment?.materialId || !surface.maskUrl) {
            return null
          }

          const material = materials.find(
            (item) => item.id === assignment.materialId,
          )

          const textureUrl = getMaterialTexture(material)

          const calibration = getSurfaceCalibration(room.id, surface.id)

          if (!textureUrl || !calibration) {
            return null
          }

          return (
            <TextureRenderer
              key={surface.id}
              baseUrl={baseUrl}
              maskUrl={surface.maskUrl}
              textureUrl={textureUrl}
              settings={assignment.settings}
              calibration={calibration}
            />
          )
        })}
      </div>

      {/* VERSION LABELS */}

      <span className={styles.labelA}>{t('materialLab.compare.versionA')}</span>

      <span className={styles.labelB}>{t('materialLab.compare.versionB')}</span>

      {/* COMPARISON DIVIDER */}

      <div
        className={styles.divider}
        style={{
          left: `${split}%`,
        }}
      >
        <div className={styles.handle}>
          <ChevronLeft size={16} strokeWidth={1.5} />

          <ChevronRight size={16} strokeWidth={1.5} />
        </div>
      </div>

      {/* INTERACTIVE RANGE CONTROL */}

      <div className={styles.sliderTrack}>
        <input
          className={styles.slider}
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={split}
          aria-label={t('materialLab.compare.slider')}
          onChange={(event) => onSplitChange(Number(event.target.value))}
        />
      </div>
    </div>
  )
}
