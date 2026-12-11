import type { SurfaceSettings } from '../../types/materialLab'

import type { SurfaceCalibration } from './surfaceCalibration'

import { createInverseProjection } from './perspectiveTransform'

interface RenderSurfaceOptions {
  base: HTMLImageElement
  mask: HTMLImageElement
  texture: HTMLImageElement

  settings: SurfaceSettings
  calibration: SurfaceCalibration

  width: number
  height: number
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d', {
    willReadFrequently: true,
  })

  if (!context) {
    throw new Error('Canvas is unavailable')
  }

  return { canvas, context }
}

function modulo(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function parseColor(color: string) {
  const hex = /^#[0-9a-f]{6}$/i.test(color) ? color.slice(1) : 'b8b5ae'

  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ]
}

export function renderSurface({
  base,
  mask,
  texture,
  settings,
  calibration,
  width,
  height,
}: RenderSurfaceOptions): HTMLCanvasElement {
  const output = createCanvas(width, height)

  const maskLayer = createCanvas(width, height)

  maskLayer.context.drawImage(mask, 0, 0, width, height)

  const maskPixels = maskLayer.context.getImageData(0, 0, width, height).data

  // Extract approximate lighting from the room.

  const lightLayer = createCanvas(width, height)

  lightLayer.context.filter = 'blur(12px)'

  lightLayer.context.drawImage(base, 0, 0, width, height)

  const lightPixels = lightLayer.context.getImageData(0, 0, width, height).data

  // Prepare source texture.

  const textureScale = Math.min(
    1,
    1024 / Math.max(texture.naturalWidth, texture.naturalHeight),
  )

  const textureWidth = Math.max(
    1,
    Math.round(texture.naturalWidth * textureScale),
  )

  const textureHeight = Math.max(
    1,
    Math.round(texture.naturalHeight * textureScale),
  )

  const textureLayer = createCanvas(textureWidth, textureHeight)

  textureLayer.context.drawImage(texture, 0, 0, textureWidth, textureHeight)

  const texturePixels = textureLayer.context.getImageData(
    0,
    0,
    textureWidth,
    textureHeight,
  ).data

  const project = createInverseProjection(calibration.corners)

  const result = output.context.createImageData(width, height)

  const pixels = result.data

  const rotated = settings.rotation === 90 || settings.rotation === 270

  const tileWidth = Math.max(1, rotated ? settings.height : settings.width)

  const tileHeight = Math.max(1, rotated ? settings.width : settings.height)

  const groutWidth = clamp(settings.groutWidth, 0, 20)

  const pitchX = tileWidth + groutWidth
  const pitchY = tileHeight + groutWidth

  const groutColor = parseColor(settings.groutColor)

  // Calculate average surface brightness.

  let brightnessSum = 0
  let weightSum = 0

  for (let i = 0; i < maskPixels.length; i += 4) {
    const weight = (maskPixels[i] / 255) * (maskPixels[i + 3] / 255)

    if (weight < 0.01) continue

    const luminance =
      lightPixels[i] * 0.2126 +
      lightPixels[i + 1] * 0.7152 +
      lightPixels[i + 2] * 0.0722

    brightnessSum += luminance * weight
    weightSum += weight
  }

  const referenceBrightness = brightnessSum / Math.max(weightSum, 1)

  // Project each visible surface pixel.

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4

      const maskAlpha =
        (maskPixels[index] / 255) * (maskPixels[index + 3] / 255)

      if (maskAlpha < 0.005) continue

      const position = project((x + 0.5) / width, (y + 0.5) / height)

      if (!position) continue

      let worldX = position.u * calibration.widthMm

      const worldY = position.v * calibration.heightMm

      const row = Math.floor(worldY / pitchY)

      if (settings.pattern === 'staggered' && modulo(row, 2) === 1) {
        worldX += pitchX / 2
      }

      const localX = modulo(worldX, pitchX)
      const localY = modulo(worldY, pitchY)

      let red: number
      let green: number
      let blue: number

      // Grout line.

      if (localX >= tileWidth || localY >= tileHeight) {
        red = groutColor[0]
        green = groutColor[1]
        blue = groutColor[2]
      } else {
        let u = localX / tileWidth
        let v = localY / tileHeight

        const originalU = u
        const originalV = v

        switch (settings.rotation) {
          case 90:
            u = originalV
            v = 1 - originalU
            break

          case 180:
            u = 1 - originalU
            v = 1 - originalV
            break

          case 270:
            u = 1 - originalV
            v = originalU
            break
        }

        const tx = clamp(Math.floor(u * textureWidth), 0, textureWidth - 1)

        const ty = clamp(Math.floor(v * textureHeight), 0, textureHeight - 1)

        const textureIndex = (ty * textureWidth + tx) * 4

        red = texturePixels[textureIndex]
        green = texturePixels[textureIndex + 1]
        blue = texturePixels[textureIndex + 2]
      }

      const luminance =
        lightPixels[index] * 0.2126 +
        lightPixels[index + 1] * 0.7152 +
        lightPixels[index + 2] * 0.0722

      const lightFactor = clamp(
        luminance / Math.max(referenceBrightness, 1),
        0.5,
        1.6,
      )

      pixels[index] = clamp(red * lightFactor, 0, 255)

      pixels[index + 1] = clamp(green * lightFactor, 0, 255)

      pixels[index + 2] = clamp(blue * lightFactor, 0, 255)

      pixels[index + 3] = Math.round(maskAlpha * 255)
    }
  }

  output.context.putImageData(result, 0, 0)

  return output.canvas
}
