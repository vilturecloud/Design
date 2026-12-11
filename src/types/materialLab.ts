export type SurfaceType =
  'floor' | 'wall' | 'left-wall' | 'right-wall' | 'backsplash' | 'countertop'

export type RoomType =
  | 'living-room'
  | 'bathroom'
  | 'kitchen'
  | 'bedroom'
  | 'outdoor'
  | 'testing-room'

export type TileRotation = 0 | 90 | 180 | 270

export type TilePattern = 'straight' | 'staggered' | 'herringbone'

export type LabViewMode = 'single' | 'compare'

export interface SurfaceSettings {
  width: number
  height: number

  rotation: TileRotation

  groutWidth: number
  groutColor: string

  pattern: TilePattern
}

export interface SurfaceMaterial {
  materialId: string | null
  variantId: string | null

  settings: SurfaceSettings
}

export interface RoomSurface {
  id: SurfaceType

  name: {
    en: string
    id: string
  }

  maskUrl: string | null

  hotspot: {
    x: number
    y: number
  }
}

export interface RoomTemplate {
  id: string
  type: RoomType

  name: {
    en: string
    id: string
  }

  imageUrl: string | null
  thumbnailUrl: string | null

  surfaces: RoomSurface[]
}

export interface MaterialLabState {
  roomId: string

  activeSurface: SurfaceType

  viewMode: LabViewMode

  surfaces: Partial<Record<SurfaceType, SurfaceMaterial>>
}

export interface SavedDesign {
  id: string
  name: string

  roomId: string

  surfaces: MaterialLabState['surfaces']

  createdAt: string
  updatedAt: string
}
