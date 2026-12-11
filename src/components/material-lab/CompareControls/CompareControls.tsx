import { Columns2, Camera, X } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import styles from './CompareControls.module.css'

interface CompareControlsProps {
  isComparing: boolean

  onStart: () => void

  onUpdateReference: () => void

  onClose: () => void
}

export default function CompareControls({
  isComparing,
  onStart,
  onUpdateReference,
  onClose,
}: CompareControlsProps) {
  const { t } = useTranslation()

  if (!isComparing) {
    return (
      <button type="button" className={styles.start} onClick={onStart}>
        <Columns2 size={16} strokeWidth={1.5} />

        {t('materialLab.compare.start')}
      </button>
    )
  }

  return (
    <div className={styles.controls}>
      <button
        type="button"
        onClick={onUpdateReference}
        title={t('materialLab.compare.capture')}
      >
        <Camera size={16} strokeWidth={1.5} />

        {t('materialLab.compare.capture')}
      </button>

      <button
        type="button"
        className={styles.close}
        onClick={onClose}
        aria-label={t('materialLab.compare.close')}
      >
        <X size={16} strokeWidth={1.5} />
      </button>
    </div>
  )
}
