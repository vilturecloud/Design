import { Save, FolderOpen, Download, LoaderCircle } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import styles from './DesignActions.module.css'

interface DesignActionsProps {
  savedCount: number

  exporting: boolean

  onSave: () => void

  onOpen: () => void

  onExport: () => void
}

export default function DesignActions({
  savedCount,
  exporting,
  onSave,
  onOpen,
  onExport,
}: DesignActionsProps) {
  const { t } = useTranslation()

  return (
    <div className={styles.actions}>
      <button type="button" onClick={onOpen}>
        <FolderOpen size={16} strokeWidth={1.5} />

        {t('materialLab.designs.title')}

        <span className={styles.count}>{savedCount}</span>
      </button>

      <button type="button" onClick={onSave}>
        <Save size={16} strokeWidth={1.5} />

        {t('materialLab.designs.save')}
      </button>

      <button
        type="button"
        className={styles.exportButton}
        disabled={exporting}
        aria-busy={exporting}
        onClick={onExport}
      >
        {exporting ? (
          <LoaderCircle size={16} className={styles.spinner} />
        ) : (
          <Download size={16} strokeWidth={1.5} />
        )}

        {exporting
          ? t('materialLab.designs.exporting')
          : t('materialLab.designs.export')}
      </button>
    </div>
  )
}
