import { X, Settings2, RotateCw } from 'lucide-react'

import { motion, useReducedMotion } from 'framer-motion'

import { useTranslation } from 'react-i18next'

import type {
  SurfaceType,
  SurfaceSettings as Settings,
  TileRotation,
  TilePattern,
} from '../../../types/materialLab'

import styles from './SurfaceSettings.module.css'

interface SurfaceSettingsProps {
  activeSurface: SurfaceType

  settings: Settings

  onChange: (settings: Partial<Settings>) => void

  onClose: () => void
}

const rotations: TileRotation[] = [0, 90, 180, 270]

const presets = [
  [300, 600],
  [600, 600],
  [600, 1200],
  [800, 800],
  [800, 1600],
  [1200, 1200],
]

const groutColors = [
  '#ffffff',
  '#dedbd4',
  '#b8b5ae',
  '#888888',
  '#444444',
  '#222222',
]

const patterns: TilePattern[] = ['straight', 'staggered']

export default function SurfaceSettings({
  activeSurface,
  settings,
  onChange,
  onClose,
}: SurfaceSettingsProps) {
  const { t } = useTranslation()

  const reduceMotion = useReducedMotion()

  function changeDimension(field: 'width' | 'height', value: string) {
    const number = Number(value)

    if (Number.isFinite(number) && number >= 50 && number <= 3600) {
      onChange({
        [field]: number,
      })
    }
  }

  return (
    <motion.section
      className={styles.panel}
      aria-label={t('materialLab.settings.title')}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: reduceMotion ? 0 : 12,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* HEADER */}

      <div className={styles.header}>
        <div className={styles.identity}>
          <Settings2 size={17} strokeWidth={1.5} />

          <div>
            <h3>{t('materialLab.settings.title')}</h3>

            <span>{t(`materialLab.${activeSurface}`)}</span>
          </div>
        </div>

        <button
          type="button"
          className={styles.close}
          aria-label={t('materialLab.settings.close')}
          onClick={onClose}
        >
          <X size={18} strokeWidth={1.5} />
        </button>
      </div>

      <div className={styles.body}>
        {/* DIMENSIONS */}

        <div className={styles.group}>
          <span className={styles.label}>
            {t('materialLab.settings.dimensions')}
          </span>

          <div className={styles.presets}>
            {presets.map(([width, height]) => (
              <button
                key={`${width}-${height}`}
                type="button"
                aria-pressed={
                  settings.width === width && settings.height === height
                }
                onClick={() => onChange({ width, height })}
              >
                {width} × {height}
              </button>
            ))}
          </div>

          <div className={styles.dimensions}>
            <label>
              {t('materialLab.settings.width')}

              <div className={styles.numberInput}>
                <input
                  key={`width-${settings.width}`}
                  type="number"
                  min={50}
                  max={3600}
                  defaultValue={settings.width}
                  onBlur={(event) => {
                    changeDimension('width', event.target.value)

                    const number = Number(event.target.value)

                    if (
                      !Number.isFinite(number) ||
                      number < 50 ||
                      number > 3600
                    ) {
                      event.target.value = String(settings.width)
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.currentTarget.blur()
                    }
                  }}
                />

                <span>mm</span>
              </div>
            </label>

            <label>
              {t('materialLab.settings.height')}

              <div className={styles.numberInput}>
                <input
                  key={`height-${settings.height}`}
                  type="number"
                  min={50}
                  max={3600}
                  defaultValue={settings.height}
                  onBlur={(event) => {
                    changeDimension('height', event.target.value)

                    const number = Number(event.target.value)

                    if (
                      !Number.isFinite(number) ||
                      number < 50 ||
                      number > 3600
                    ) {
                      event.target.value = String(settings.height)
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.currentTarget.blur()
                    }
                  }}
                />

                <span>mm</span>
              </div>
            </label>
          </div>
        </div>

        {/* ROTATION */}

        <div className={styles.group}>
          <span className={styles.label}>
            <RotateCw size={13} strokeWidth={1.5} />

            {t('materialLab.settings.rotation')}
          </span>

          <div className={styles.rotations}>
            {rotations.map((rotation) => (
              <button
                key={rotation}
                type="button"
                aria-pressed={settings.rotation === rotation}
                onClick={() => onChange({ rotation })}
              >
                {rotation}°
              </button>
            ))}
          </div>
        </div>

        {/* GROUT */}

        <div className={styles.group}>
          <div className={styles.labelRow}>
            <label className={styles.label} htmlFor="lab-grout">
              {t('materialLab.settings.groutWidth')}
            </label>

            <span className={styles.value}>{settings.groutWidth} mm</span>
          </div>

          <input
            id="lab-grout"
            className={styles.range}
            type="range"
            min={0}
            max={10}
            step={0.5}
            value={settings.groutWidth}
            onChange={(event) =>
              onChange({
                groutWidth: Number(event.target.value),
              })
            }
          />

          <div className={styles.rangeLabels}>
            <span>0 mm</span>
            <span>10 mm</span>
          </div>
        </div>

        {/* GROUT COLOR */}

        <div className={styles.group}>
          <span className={styles.label}>
            {t('materialLab.settings.groutColor')}
          </span>

          <div className={styles.colors}>
            {groutColors.map((color) => (
              <button
                key={color}
                type="button"
                title={color}
                aria-label={color}
                aria-pressed={settings.groutColor === color}
                onClick={() =>
                  onChange({
                    groutColor: color,
                  })
                }
              >
                <span
                  style={{
                    backgroundColor: color,
                  }}
                />
              </button>
            ))}

            <input
              type="color"
              className={styles.customColor}
              aria-label={t('materialLab.settings.customColor')}
              value={settings.groutColor}
              onChange={(event) =>
                onChange({
                  groutColor: event.target.value,
                })
              }
            />
          </div>
        </div>

        {/* INSTALLATION PATTERN */}

        <div className={styles.group}>
          <span className={styles.label}>
            {t('materialLab.settings.pattern')}
          </span>

          <div className={styles.patterns}>
            {patterns.map((pattern) => (
              <button
                key={pattern}
                type="button"
                aria-pressed={settings.pattern === pattern}
                onClick={() => onChange({ pattern })}
              >
                <div className={styles.patternPreview} data-pattern={pattern} />

                <span>{t(`materialLab.settings.${pattern}`)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER */}

      <div className={styles.footer}>
        <button type="button" onClick={onClose}>
          {t('materialLab.settings.done')}
        </button>
      </div>
    </motion.section>
  )
}
