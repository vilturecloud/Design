import { Grid2X2, BrickWall } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import type { SurfaceType } from '../../../types/materialLab'

import styles from './SurfaceSelector.module.css'

interface SurfaceSelectorProps {
  activeSurface: SurfaceType

  onSelect: (surface: SurfaceType) => void
}

export default function SurfaceSelector({
  activeSurface,
  onSelect,
}: SurfaceSelectorProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.selector}>
      <button
        type="button"
        aria-pressed={activeSurface === 'floor'}
        className={`${styles.button} ${
          activeSurface === 'floor' ? styles.active : ''
        }`}
        onClick={() => onSelect('floor')}
      >
        <Grid2X2 size={16} strokeWidth={1.5} />

        {t('materialLab.floor')}
      </button>

      <button
        type="button"
        aria-pressed={activeSurface === 'wall'}
        className={`${styles.button} ${
          activeSurface === 'wall' ? styles.active : ''
        }`}
        onClick={() => onSelect('wall')}
      >
        <BrickWall size={16} strokeWidth={1.5} />

        {t('materialLab.wall')}
      </button>
    </div>
  )
}
