import { useEffect, useRef, useState } from 'react'

import type { SurfaceSettings } from '../../../types/materialLab'

import type { SurfaceCalibration } from '../../../utils/material-lab/surfaceCalibration'

import { renderSurface } from '../../../utils/material-lab/renderSurface'

import styles from './TextureRenderer.module.css'

interface TextureRendererProps {
  baseUrl: string
  maskUrl: string
  textureUrl: string

  settings: SurfaceSettings
  calibration: SurfaceCalibration
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)

    image.onerror = () => reject(new Error(`Cannot load image: ${url}`))

    image.src = url
  })
}

export default function TextureRenderer({
  baseUrl,
  maskUrl,
  textureUrl,
  settings,
  calibration,
}: TextureRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [error, setError] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function render() {
      try {
        const [base, mask, texture] = await Promise.all([
          loadImage(baseUrl),
          loadImage(maskUrl),
          loadImage(textureUrl),
        ])

        if (cancelled) return

        if (
          base.naturalWidth !== mask.naturalWidth ||
          base.naturalHeight !== mask.naturalHeight
        ) {
          throw new Error('Mask resolution mismatch')
        }

        // Limit working resolution for performance.

        const scale = Math.min(1, 1280 / base.naturalWidth)

        const width = Math.round(base.naturalWidth * scale)

        const height = Math.round(base.naturalHeight * scale)

        const rendered = renderSurface({
          base,
          mask,
          texture,
          settings,
          calibration,
          width,
          height,
        })

        if (cancelled) return

        const canvas = canvasRef.current

        if (!canvas) return

        canvas.width = width
        canvas.height = height

        const context = canvas.getContext('2d')

        if (!context) {
          throw new Error('Canvas unavailable')
        }

        context.drawImage(rendered, 0, 0)

        setError(false)
      } catch (cause) {
        if (!cancelled) {
          console.error('[JATI. Material Lab]', cause)

          const canvas = canvasRef.current

          canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)

          setError(true)
        }
      }
    }

    const timer = window.setTimeout(() => {
      void render()
    }, 100)

    return () => {
      cancelled = true

      window.clearTimeout(timer)
    }
  }, [baseUrl, maskUrl, textureUrl, settings, calibration])

  return (
    <div className={styles.layer}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />

      {error && (
        <span className={styles.error} role="status">
          Texture preview unavailable
        </span>
      )}
    </div>
  )
}
