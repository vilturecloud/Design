import { useEffect, useRef, useState } from 'react'

import { Plus, Maximize, Minimize, Image } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import type { RoomTemplate, SurfaceType } from '../../../types/materialLab'

import SurfaceSelector from '../SurfaceSelector/SurfaceSelector'

import styles from './RoomViewport.module.css'

import SurfaceMask from '../SurfaceMask/SurfaceMask'

import TextureRenderer from '../TextureRenderer/TextureRenderer'

import { materials } from '../../../data/materials'

import { getMaterialTexture } from '../../../utils/material-lab/textureRegistry'

import { getSurfaceCalibration } from '../../../utils/material-lab/surfaceCalibration'

import type { MaterialLabState } from '../../../types/materialLab'

import CompareViewport from '../CompareViewport/CompareViewport'

interface RoomViewportProps {
  room: RoomTemplate

  activeSurface: SurfaceType

  surfaceMaterials: MaterialLabState['surfaces']

  onSelectSurface: (surface: SurfaceType) => void

  comparison?: {
    reference: MaterialLabState['surfaces']
    split: number
    onSplitChange: (value: number) => void
  }
}

export default function RoomViewport({
  room,
  activeSurface,
  surfaceMaterials,
  onSelectSurface,
  comparison,
}: RoomViewportProps) {
  const { t, i18n } = useTranslation()

  const viewportRef = useRef<HTMLDivElement>(null)

  const [expanded, setExpanded] = useState(false)

  useEffect(() => {
    function handleFullscreenChange() {
      setExpanded(document.fullscreenElement === viewportRef.current)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
    }
  }, [])

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === viewportRef.current) {
        await document.exitFullscreen()
      } else {
        await viewportRef.current?.requestFullscreen()
      }
    } catch (error) {
      console.error('[JATI. Fullscreen]', error)
    }
  }

  const [showMask, setShowMask] = useState(false)

  const selectedSurface = room.surfaces.find(
    (surface) => surface.id === activeSurface,
  )

  const language = i18n.language.startsWith('id') ? 'id' : 'en'

  return (
    <div
      ref={viewportRef}
      className={`${styles.viewport} ${expanded ? styles.expanded : ''}`}
    >
      {/* ROOM RENDER */}

      {room.imageUrl ? (
        <img
          className={styles.roomImage}
          src={room.imageUrl}
          alt={room.name[language]}
          draggable={false}
        />
      ) : (
        <div className={styles.placeholder}>
          <Image size={40} strokeWidth={1} />

          <span>{room.name[language]}</span>

          <p>{t('materialLab.renderPending')}</p>
        </div>
      )}

      {/* MATERIAL TEXTURE LAYERS */}

      {room.imageUrl &&
        room.surfaces.map((surface) => {
          const assignment = surfaceMaterials[surface.id]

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
              baseUrl={room.imageUrl!}
              maskUrl={surface.maskUrl}
              textureUrl={textureUrl}
              settings={assignment.settings}
              calibration={calibration}
            />
          )
        })}

      {/* DEVELOPMENT MASK PREVIEW */}

      {import.meta.env.DEV && (
        <>
          {showMask && selectedSurface && (
            <SurfaceMask surface={selectedSurface} />
          )}

          <button
            type="button"
            className={styles.maskDebugButton}
            aria-pressed={showMask}
            onClick={() => setShowMask((current) => !current)}
          >
            {showMask ? 'Hide Mask' : 'Show Mask'}
          </button>
        </>
      )}

      {/* MATERIAL COMPARISON */}

      {comparison && (
        <CompareViewport
          room={room}
          reference={comparison.reference}
          split={comparison.split}
          onSplitChange={comparison.onSplitChange}
        />
      )}

      {/* EDITORIAL TITLE */}

      <div className={styles.heading}>
        <span className={styles.eyebrow}>
          JATI. / {t('materialLab.eyebrow')}
        </span>

        <h1 className={styles.title}>{t('materialLab.title')}</h1>
      </div>

      {/* ROOM NAME */}

      <div className={styles.roomName}>{room.name[language]} / 01</div>

      {/* INTERACTIVE SURFACE HOTSPOTS */}

      {room.imageUrl &&
        room.surfaces.map((surface) => (
          <button
            key={surface.id}
            type="button"
            aria-label={surface.name[language]}
            aria-pressed={activeSurface === surface.id}
            className={`${styles.hotspot} ${
              activeSurface === surface.id ? styles.hotspotActive : ''
            }`}
            style={{
              left: `${surface.hotspot.x}%`,
              top: `${surface.hotspot.y}%`,
            }}
            onClick={() => onSelectSurface(surface.id)}
          >
            <Plus size={18} strokeWidth={1.5} />
          </button>
        ))}

      {/* SURFACE CONTROL */}

      <div className={styles.surfaceControl}>
        <SurfaceSelector
          activeSurface={activeSurface}
          onSelect={onSelectSurface}
        />
      </div>

      {/* EXPANDED VIEW */}

      <button
        type="button"
        className={styles.fullscreenButton}
        aria-label={t('materialLab.fullscreen')}
        aria-pressed={expanded}
        onClick={() => void toggleFullscreen()}
      >
        {expanded ? (
          <Minimize size={19} strokeWidth={1.5} />
        ) : (
          <Maximize size={19} strokeWidth={1.5} />
        )}
      </button>
    </div>
  )
}
