import { useEffect, useRef } from 'react'

import { X, FolderOpen, Trash2, Layers } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import type { Material } from '../../../types/material'

import type { SavedDesign } from '../../../types/materialLab'

import styles from './SavedDesigns.module.css'

interface SavedDesignsProps {
  designs: SavedDesign[]

  materials: Material[]

  onLoad: (design: SavedDesign) => void

  onDelete: (id: string) => void

  onClose: () => void
}

export default function SavedDesigns({
  designs,
  materials,
  onLoad,
  onDelete,
  onClose,
}: SavedDesignsProps) {
  const { t, i18n } = useTranslation()

  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog?.open) {
        dialog.close()
      }
    }
  }, [])

  function getMaterialName(id: string | null | undefined) {
    if (!id) {
      return t('materialLab.originalSurface')
    }

    return (
      materials.find((material) => material.id === id)?.name ??
      t('materialLab.designs.unavailable')
    )
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="saved-designs-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <div className={styles.header}>
        <div>
          <span className={styles.eyebrow}>JATI. / MATERIAL LAB</span>

          <h2 id="saved-designs-title">{t('materialLab.designs.title')}.</h2>
        </div>

        <button
          type="button"
          className={styles.iconButton}
          aria-label={t('materialLab.settings.close')}
          onClick={onClose}
        >
          <X size={20} strokeWidth={1.5} />
        </button>
      </div>

      <div className={styles.body}>
        {designs.length === 0 && (
          <div className={styles.empty}>
            <Layers size={28} strokeWidth={1} />

            <p>{t('materialLab.designs.empty')}</p>
          </div>
        )}

        {designs.map((design) => (
          <article key={design.id} className={styles.design}>
            <div className={styles.identity}>
              <strong>{design.name}</strong>

              <span>
                {new Date(design.createdAt).toLocaleString(i18n.language)}
              </span>

              <div className={styles.surfaces}>
                <span>
                  {t('materialLab.floor')}:{' '}
                  {getMaterialName(design.surfaces.floor?.materialId)}
                </span>

                <span>
                  {t('materialLab.wall')}:{' '}
                  {getMaterialName(design.surfaces.wall?.materialId)}
                </span>
              </div>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.iconButton}
                title={t('materialLab.designs.open')}
                aria-label={t('materialLab.designs.open')}
                onClick={() => onLoad(design)}
              >
                <FolderOpen size={19} strokeWidth={1.5} />
              </button>

              <button
                type="button"
                className={styles.iconButton}
                title={t('materialLab.designs.delete')}
                aria-label={t('materialLab.designs.delete')}
                onClick={() => {
                  const confirmed = window.confirm(
                    t('materialLab.designs.confirmDelete', {
                      name: design.name,
                    }),
                  )

                  if (confirmed) {
                    onDelete(design.id)
                  }
                }}
              >
                <Trash2 size={17} strokeWidth={1.5} />
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className={styles.footer}>
        {t('materialLab.designs.localNotice')}
      </div>
    </dialog>
  )
}
