import type { RoomTemplate, MaterialLabState } from '../../types/materialLab'

import type { Material } from '../../types/material'

import { getMaterialTexture } from './textureRegistry'

import { getSurfaceCalibration } from './surfaceCalibration'

import { renderSurface } from './renderSurface'

type SurfaceAssignments = MaterialLabState['surfaces']

interface ExportDesignOptions {
  room: RoomTemplate

  materials: Material[]

  surfaces: SurfaceAssignments

  reference?: SurfaceAssignments | null

  split?: number

  watermark?: boolean
}

function loadImage(url: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()

    image.onload = () => resolve(image)

    image.onerror = () => reject(new Error(`Cannot load image: ${url}`))

    image.src = url
  })
}

async function renderScene(
  room: RoomTemplate,
  materials: Material[],
  surfaces: SurfaceAssignments,
  base: HTMLImageElement,
) {
  const canvas = document.createElement('canvas')

  canvas.width = base.naturalWidth
  canvas.height = base.naturalHeight

  const context = canvas.getContext('2d')

  if (!context) {
    throw new Error('Canvas unavailable')
  }

  context.drawImage(base, 0, 0)

  for (const surface of room.surfaces) {
    const assignment = surfaces[surface.id]

    if (!assignment?.materialId) continue

    const material = materials.find((item) => item.id === assignment.materialId)

    const textureUrl = getMaterialTexture(material)

    const calibration = getSurfaceCalibration(room.id, surface.id)

    if (!textureUrl || !calibration || !surface.maskUrl) {
      throw new Error(`Surface unavailable: ${surface.id}`)
    }

    const [mask, texture] = await Promise.all([
      loadImage(surface.maskUrl),
      loadImage(textureUrl),
    ])

    if (
      mask.naturalWidth !== base.naturalWidth ||
      mask.naturalHeight !== base.naturalHeight
    ) {
      throw new Error('Mask resolution mismatch')
    }

    const layer = renderSurface({
      base,
      mask,
      texture,

      settings: assignment.settings,

      calibration,

      width: canvas.width,
      height: canvas.height,
    })

    context.drawImage(layer, 0, 0)
  }

  return canvas
}

export async function exportDesign({
  room,
  materials,
  surfaces,
  reference = null,
  split = 50,
  watermark = true,
}: ExportDesignOptions) {
  if (!room.imageUrl) {
    throw new Error('Room image unavailable')
  }

  const base = await loadImage(room.imageUrl)

  const output = await renderScene(room, materials, surfaces, base)

  const context = output.getContext('2d')

  if (!context) {
    throw new Error('Canvas unavailable')
  }

  const { width, height } = output

  // Comparison export.

  if (reference) {
    const referenceCanvas = await renderScene(room, materials, reference, base)

    const boundary = Math.round(
      (width * Math.max(0, Math.min(100, split))) / 100,
    )

    context.save()

    context.beginPath()
    context.rect(0, 0, boundary, height)
    context.clip()

    context.drawImage(referenceCanvas, 0, 0)

    context.restore()

    if (boundary > 0 && boundary < width) {
      context.fillStyle = '#ffffff'

      context.fillRect(boundary - 1, 0, 2, height)
    }

    const padding = Math.round(width * 0.02)

    context.font = '500 20px Arial'

    const labelWidth = 136
    const labelHeight = 40

    if (boundary >= labelWidth + padding * 2) {
      context.fillStyle = 'rgba(0, 0, 0, 0.7)'

      context.fillRect(padding, padding, labelWidth, labelHeight)

      context.fillStyle = '#ffffff'

      context.fillText('VERSION A', padding + 12, padding + 27)
    }

    if (width - boundary >= labelWidth + padding * 2) {
      context.fillStyle = 'rgba(0, 0, 0, 0.7)'

      context.fillRect(
        width - padding - labelWidth,
        padding,
        labelWidth,
        labelHeight,
      )

      context.fillStyle = '#ffffff'

      context.fillText(
        'VERSION B',
        width - padding - labelWidth + 12,
        padding + 27,
      )
    }
  }

  // JATI. watermark.

  if (watermark) {
    const padding = Math.round(width * 0.025)

    context.save()

    context.textAlign = 'right'

    context.font = `${Math.round(width * 0.026)}px Georgia`

    context.fillStyle = '#ffffff'

    context.shadowColor = 'rgba(0, 0, 0, 0.5)'
    context.shadowBlur = 8

    context.fillText('JATI.', width - padding, height - padding - 16)

    context.font = `${Math.round(width * 0.009)}px Arial`

    context.fillText(
      'MATERIAL LAB / VISUAL SIMULATION',
      width - padding,
      height - padding,
    )

    context.restore()
  }

  const blob = await new Promise<Blob>((resolve, reject) => {
    output.toBlob((result) => {
      if (result) {
        resolve(result)
      } else {
        reject(new Error('Export creation failed'))
      }
    }, 'image/png')
  })

  const url = URL.createObjectURL(blob)

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')

  const mode = reference ? 'comparison' : 'visualization'

  const link = document.createElement('a')

  link.href = url
  link.download = `JATI-${room.id}-${mode}-${timestamp}.png`

  document.body.appendChild(link)

  link.click()
  link.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 10000)
}
