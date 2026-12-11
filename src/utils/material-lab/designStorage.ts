import type { SavedDesign } from '../../types/materialLab'

const STORAGE_KEY = 'jati.material-lab.designs.v1'

export function readSavedDesigns(): SavedDesign[] {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (!raw) return []

  const data: unknown = JSON.parse(raw)

  if (!Array.isArray(data)) {
    throw new Error('Invalid saved designs data')
  }

  return data as SavedDesign[]
}

export function writeSavedDesigns(designs: SavedDesign[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(designs))
}
