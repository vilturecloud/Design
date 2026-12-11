import { useState } from 'react'

import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

import { Settings2 } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import { materials } from '../../data/materials'

import type { SavedDesign } from '../../types/materialLab'

import { getRoomTemplate, roomTemplates } from '../../data/rooms'

import { useMaterialLab } from '../../hooks/useMaterialLab'

import { useMaterialComparison } from '../../hooks/useMaterialComparison'

import { useSavedDesigns } from '../../hooks/useSavedDesigns'

import { exportDesign } from '../../utils/material-lab/exportDesign'

import { getMaterialTexture } from '../../utils/material-lab/textureRegistry'

import RoomViewport from '../../components/material-lab/RoomViewport/RoomViewport'

import MaterialLibrary from '../../components/material-lab/MaterialLibrary/MaterialLibrary'

import LabToolbar from '../../components/material-lab/LabToolbar/LabToolbar'

import SurfaceSettings from '../../components/material-lab/SurfaceSettings/SurfaceSettings'

import CompareControls from '../../components/material-lab/CompareControls/CompareControls'

import SavedDesigns from '../../components/material-lab/SavedDesigns/SavedDesigns'

import DesignActions from '../../components/material-lab/DesignActions/DesignActions'

import styles from './MaterialLab.module.css'

export default function MaterialLab() {
  const { t } = useTranslation()

  const reduceMotion = useReducedMotion()

  const [settingsOpen, setSettingsOpen] = useState(false)

  const [savedOpen, setSavedOpen] = useState(false)

  const [exporting, setExporting] = useState(false)

  const [message, setMessage] = useState('')

  /* MATERIAL LAB STATE */

  const {
    state,
    selectSurface,
    applyMaterial,
    updateSettings,
    resetLab,
    restoreDesign,
  } = useMaterialLab()

  /* COMPARISON STATE */

  const {
    reference,
    split,
    isComparing,
    startComparison,
    updateReference,
    stopComparison,
    updateSplit,
  } = useMaterialComparison()

  /* SAVED DESIGNS */

  const { designs, storageError, saveDesign, deleteDesign } = useSavedDesigns()

  /* DERIVED STATE */

  const room = getRoomTemplate(state.roomId) ?? roomTemplates[0]

  const activeSettings = state.surfaces[state.activeSurface]?.settings

  const selectedMaterialId =
    state.surfaces[state.activeSurface]?.materialId ?? null

  const floorMaterial =
    materials.find(
      (material) => material.id === state.surfaces.floor?.materialId,
    ) ?? null

  const wallMaterial =
    materials.find(
      (material) => material.id === state.surfaces.wall?.materialId,
    ) ?? null

  /* RESET */

  function handleReset() {
    resetLab()
    stopComparison()
    setSettingsOpen(false)
    setMessage('')
  }

  /* COMPARE */

  function handleStartComparison() {
    startComparison(state.surfaces)
    setSettingsOpen(false)
  }

  /* SAVE DESIGN */

  function handleSave() {
    const name = window.prompt(
      t('materialLab.designs.namePrompt'),
      `Living Room — Design ${designs.length + 1}`,
    )

    if (!name?.trim()) return

    const saved = saveDesign(name, state.roomId, state.surfaces)

    setMessage(
      saved
        ? t('materialLab.designs.saved')
        : t('materialLab.designs.saveFailed'),
    )
  }

  /* RESTORE DESIGN */

  function handleLoad(design: SavedDesign) {
    if (!getRoomTemplate(design.roomId)) {
      setMessage(t('materialLab.designs.loadFailed'))

      setSavedOpen(false)
      return
    }

    const missingMaterial = Object.values(design.surfaces).some(
      (assignment) => {
        if (!assignment?.materialId) {
          return false
        }

        const material = materials.find(
          (item) => item.id === assignment.materialId,
        )

        return !getMaterialTexture(material)
      },
    )

    if (missingMaterial) {
      setMessage(t('materialLab.designs.loadFailed'))

      setSavedOpen(false)
      return
    }

    restoreDesign(design)
    stopComparison()

    setSettingsOpen(false)
    setSavedOpen(false)

    setMessage(t('materialLab.designs.loaded'))
  }

  /* DELETE DESIGN */

  function handleDelete(id: string) {
    const deleted = deleteDesign(id)

    if (!deleted) {
      setSavedOpen(false)
    }

    setMessage(
      deleted
        ? t('materialLab.designs.deleted')
        : t('materialLab.designs.saveFailed'),
    )
  }

  /* EXPORT PNG */

  async function handleExport() {
    if (!room || exporting) return

    setExporting(true)
    setMessage('')

    try {
      await exportDesign({
        room,
        materials,

        surfaces: state.surfaces,

        reference,
        split,

        watermark: true,
      })

      setMessage(t('materialLab.designs.exported'))
    } catch (error) {
      console.error('[JATI. Export]', error)

      setMessage(t('materialLab.designs.exportFailed'))
    } finally {
      setExporting(false)
    }
  }

  if (!room) return null

  return (
    <motion.main
      className={styles.page}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* ROOM WORKSPACE */}

      <div className={styles.workspace}>
        <RoomViewport
          room={room}
          activeSurface={state.activeSurface}
          surfaceMaterials={state.surfaces}
          onSelectSurface={selectSurface}
          comparison={
            reference
              ? {
                  reference,
                  split,
                  onSplitChange: updateSplit,
                }
              : undefined
          }
        />

        <button
          type="button"
          className={styles.settingsToggle}
          aria-label={t('materialLab.settings.title')}
          aria-expanded={settingsOpen}
          onClick={() => setSettingsOpen((current) => !current)}
        >
          <Settings2 size={19} strokeWidth={1.5} />
        </button>

        <AnimatePresence>
          {settingsOpen && activeSettings && (
            <motion.div
              key="surface-settings-panel"
              className={styles.settingsPanel}
            >
              <SurfaceSettings
                key={state.activeSurface}
                activeSurface={state.activeSurface}
                settings={activeSettings}
                onChange={updateSettings}
                onClose={() => setSettingsOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* UNIFIED DESIGN TOOLBAR */}

      <div className={styles.comparisonToolbar}>
        <CompareControls
          isComparing={isComparing}
          onStart={handleStartComparison}
          onUpdateReference={() => updateReference(state.surfaces)}
          onClose={stopComparison}
        />

        <DesignActions
          savedCount={designs.length}
          exporting={exporting}
          onSave={handleSave}
          onOpen={() => setSavedOpen(true)}
          onExport={handleExport}
        />
      </div>

      {/* COMPARISON STATUS */}

      {isComparing && (
        <p className={styles.compareStatus}>
          {t('materialLab.compare.activeHint')}
        </p>
      )}

      {/* CURRENT MATERIALS */}

      <LabToolbar
        floorMaterial={floorMaterial}
        wallMaterial={wallMaterial}
        onReset={handleReset}
      />

      {/* MATERIAL LIBRARY */}

      <MaterialLibrary
        materials={materials}
        selectedMaterialId={selectedMaterialId}
        onSelect={applyMaterial}
      />

      {/* SAVED DESIGNS MODAL */}

      {savedOpen && (
        <SavedDesigns
          designs={designs}
          materials={materials}
          onLoad={handleLoad}
          onDelete={handleDelete}
          onClose={() => setSavedOpen(false)}
        />
      )}

      {/* STORAGE WARNING */}

      {storageError && (
        <p className={styles.storageWarning} role="alert">
          {t('materialLab.designs.storageError')}
        </p>
      )}

      {/* ACTION NOTIFICATION */}

      <div className={styles.statusRegion} role="status" aria-live="polite">
        {message && (
          <div className={styles.notification}>
            <span>{message}</span>

            <button
              type="button"
              aria-label={t('materialLab.settings.close')}
              onClick={() => setMessage('')}
            >
              ×
            </button>
          </div>
        )}
      </div>
    </motion.main>
  )
}
