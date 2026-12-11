import type { Point } from './surfaceCalibration'

export function createInverseProjection(corners: [Point, Point, Point, Point]) {
  const [p0, p1, p2, p3] = corners

  const dx1 = p1.x - p2.x
  const dx2 = p3.x - p2.x
  const dx3 = p0.x - p1.x + p2.x - p3.x

  const dy1 = p1.y - p2.y
  const dy2 = p3.y - p2.y
  const dy3 = p0.y - p1.y + p2.y - p3.y

  const determinant = dx1 * dy2 - dx2 * dy1

  if (Math.abs(determinant) < 0.0000001) {
    throw new Error('Invalid surface calibration')
  }

  const g = (dx3 * dy2 - dx2 * dy3) / determinant

  const h = (dx1 * dy3 - dx3 * dy1) / determinant

  const a = p1.x - p0.x + g * p1.x
  const b = p3.x - p0.x + h * p3.x
  const c = p0.x

  const d = p1.y - p0.y + g * p1.y
  const e = p3.y - p0.y + h * p3.y
  const f = p0.y

  return function project(x: number, y: number) {
    const A = a - x * g
    const B = b - x * h

    const C = d - y * g
    const D = e - y * h

    const X = x - c
    const Y = y - f

    const det = A * D - B * C

    if (Math.abs(det) < 0.0000001) {
      return null
    }

    return {
      u: (X * D - B * Y) / det,
      v: (A * Y - X * C) / det,
    }
  }
}
