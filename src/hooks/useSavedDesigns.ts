import { useState } from 'react'

import type { MaterialLabState, SavedDesign } from '../types/materialLab'

import {
  readSavedDesigns,
  writeSavedDesigns,
} from '../utils/material-lab/designStorage'

interface StorageState {
  designs: SavedDesign[]
  error: boolean
}

function initializeStorage(): StorageState {
  try {
    return {
      designs: readSavedDesigns(),
      error: false,
    }
  } catch {
    return {
      designs: [],
      error: true,
    }
  }
}

export function useSavedDesigns() {
  const [storage, setStorage] = useState(initializeStorage)

  function persist(designs: SavedDesign[]) {
    try {
      // Read first so malformed existing data
      // is not silently overwritten.
      readSavedDesigns()

      writeSavedDesigns(designs)

      setStorage({
        designs,
        error: false,
      })

      return true
    } catch {
      setStorage((current) => ({
        ...current,
        error: true,
      }))

      return false
    }
  }

  function saveDesign(
    name: string,
    roomId: string,
    surfaces: MaterialLabState['surfaces'],
  ) {
    const cleanName = name.trim()

    if (!cleanName) return null

    const now = new Date().toISOString()

    const design: SavedDesign = {
      id: crypto.randomUUID(),

      name: cleanName,

      roomId,

      surfaces: structuredClone(surfaces),

      createdAt: now,
      updatedAt: now,
    }

    const saved = persist([design, ...storage.designs])

    return saved ? design : null
  }

  function deleteDesign(id: string) {
    return persist(storage.designs.filter((design) => design.id !== id))
  }

  return {
    designs: storage.designs,
    storageError: storage.error,

    saveDesign,
    deleteDesign,
  }
}
