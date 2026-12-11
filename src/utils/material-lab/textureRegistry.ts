import type { Material } from '../../types/material'

export function getMaterialTexture(
  material: Material | null | undefined,
): string | null {
  if (!material) return null

  const pattern = material.images.find(
    (image) => image.type === 'pattern' && image.url,
  )

  const product = material.images.find(
    (image) => image.type === 'product' && image.url,
  )

  return pattern?.url ?? product?.url ?? null
}

export function hasMaterialTexture(material: Material): boolean {
  return Boolean(getMaterialTexture(material))
}
