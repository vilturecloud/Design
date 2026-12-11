import type { SurfaceType } from '../../types/materialLab'

export interface Point {
  x: number
  y: number
}

export interface SurfaceCalibration {
  corners: [Point, Point, Point, Point]

  widthMm: number
  heightMm: number
}

const livingRoomCalibration: Partial<Record<SurfaceType, SurfaceCalibration>> =
  {
    floor: {
      corners: [
        { x: 0.24, y: 0.595 },
        { x: 0.79, y: 0.595 },
        { x: 1.48, y: 1.0 },
        { x: -0.48, y: 1.0 },
      ],

      widthMm: 6800,
      heightMm: 4200,
    },

    wall: {
      corners: [
        { x: 0.21, y: 0.13 },
        { x: 0.772, y: 0.13 },
        { x: 0.772, y: 0.598 },
        { x: 0.21, y: 0.598 },
      ],

      widthMm: 6200,
      heightMm: 2900,
    },
  }

export function getSurfaceCalibration(
  roomId: string,
  surface: SurfaceType,
): SurfaceCalibration | null {
  if (roomId === 'living-room-01') {
    return livingRoomCalibration[surface] ?? null
  }

  return null
}
