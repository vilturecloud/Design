import { RotateCcw } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import type { Material } from '../../../types/material'

import styles from './LabToolbar.module.css'

interface LabToolbarProps {
  floorMaterial: Material | null

  wallMaterial: Material | null

  onReset: () => void
}

export default function LabToolbar({
  floorMaterial,
  wallMaterial,
  onReset,
}: LabToolbarProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.toolbar}>
      <div className={styles.selection}>
        <div className={styles.item}>
          <span>{t('materialLab.floor')}</span>

          <strong>
            {floorMaterial?.name ?? t('materialLab.originalSurface')}
          </strong>
        </div>

        <div className={styles.separator} />

        <div className={styles.item}>
          <span>{t('materialLab.wall')}</span>

          <strong>
            {wallMaterial?.name ?? t('materialLab.originalSurface')}
          </strong>
        </div>
      </div>

      <button type="button" className={styles.reset} onClick={onReset}>
        <RotateCcw size={15} strokeWidth={1.5} />

        {t('materialLab.reset')}
      </button>
    </div>
  )
}
