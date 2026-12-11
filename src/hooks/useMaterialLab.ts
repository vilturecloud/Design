import { useState } from 'react'

import type {
  MaterialLabState,
  SurfaceType,
  SurfaceSettings,
  LabViewMode,
  SavedDesign,
} from '../types/materialLab'

function createDefaultSettings(): SurfaceSettings {
  return {
    width: 600,
    height: 600,

    rotation: 0,

    groutWidth: 2,
    groutColor: '#b8b5ae',

    pattern: 'straight',
  }
}

function createInitialState(): MaterialLabState {
  return {
    roomId: 'living-room-01',

    activeSurface: 'floor',

    viewMode: 'single',

    surfaces: {
      floor: {
        materialId: null,
        variantId: null,
        settings: createDefaultSettings(),
      },

      wall: {
        materialId: null,
        variantId: null,
        settings: createDefaultSettings(),
      },
    },
  }
}

export function useMaterialLab() {
  const [state, setState] = useState(createInitialState)

  function selectSurface(surface: SurfaceType) {
    setState((current) => ({
      ...current,
      activeSurface: surface,
    }))
  }

  function applyMaterial(materialId: string, variantId: string | null = null) {
    setState((current) => {
      const surface = current.activeSurface

      return {
        ...current,

        surfaces: {
          ...current.surfaces,

          [surface]: {
            settings:
              current.surfaces[surface]?.settings ?? createDefaultSettings(),

            materialId,
            variantId,
          },
        },
      }
    })
  }

  function updateSettings(settings: Partial<SurfaceSettings>) {
    setState((current) => {
      const surface = current.activeSurface

      const existing = current.surfaces[surface]

      return {
        ...current,

        surfaces: {
          ...current.surfaces,

          [surface]: {
            materialId: existing?.materialId ?? null,

            variantId: existing?.variantId ?? null,

            settings: {
              ...createDefaultSettings(),
              ...existing?.settings,
              ...settings,
            },
          },
        },
      }
    })
  }

  function setViewMode(viewMode: LabViewMode) {
    setState((current) => ({
      ...current,
      viewMode,
    }))
  }

  function resetLab() {
    setState(createInitialState())
  }

  function restoreDesign(design: SavedDesign) {
    const initial = createInitialState()

    setState({
      ...initial,

      roomId: design.roomId,

      activeSurface: 'floor',

      viewMode: 'single',

      surfaces: {
        ...initial.surfaces,
        ...structuredClone(design.surfaces),
      },
    })
  }

  return {
    state,

    selectSurface,
    applyMaterial,
    updateSettings,
    setViewMode,
    resetLab,
    restoreDesign,
  }
}
