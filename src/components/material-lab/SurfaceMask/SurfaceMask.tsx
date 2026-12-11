import type { RoomSurface } from '../../../types/materialLab'

import styles from './SurfaceMask.module.css'

interface SurfaceMaskProps {
  surface: RoomSurface
}

export default function SurfaceMask({ surface }: SurfaceMaskProps) {
  if (!surface.maskUrl) return null

  return (
    <div
      className={styles.mask}
      data-surface={surface.id}
      aria-hidden="true"
      style={{
        maskImage: `url("${surface.maskUrl}")`,
        WebkitMaskImage: `url("${surface.maskUrl}")`,
      }}
    />
  )
}
