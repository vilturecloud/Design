import type { Material } from '../types/material'

import { valentinoMaterials } from './materials/valentino'
import { romanMaterials } from './materials/roman'
import { niroMaterials } from './materials/niro'
import { platinumMaterials } from './materials/platinum'
import { lifestoneMaterials } from './materials/lifestone'
import { infinitiMaterials } from './materials/infiniti'
import { getVerifiedRomanName } from './romanVerification'

import { getLocalMaterialImages } from '../utils/materialImageRegistry'

import { mergeWarehouseMaterials } from '../utils/mergeWarehouseMaterials'

const catalogueMaterials: Material[] = [
  ...valentinoMaterials,
  ...romanMaterials,
  ...niroMaterials,
  ...platinumMaterials,
  ...lifestoneMaterials,
  ...infinitiMaterials,
]

const combinedMaterials = mergeWarehouseMaterials(catalogueMaterials)

export const materials: Material[] = combinedMaterials.map((material) => {
  const prefix = `${material.brandId}-`

  const productSlug = material.id.startsWith(prefix)
    ? material.id.slice(prefix.length)
    : material.id

  const localImages = getLocalMaterialImages(material.brandId, productSlug)

  const images = [...localImages, ...material.images].filter(
    (image, index, allImages) =>
      allImages.findIndex((item) => item.id === image.id) === index,
  )

  return {
    ...material,
    images,
  }
})

export function getMaterialById(id: string) {
  return materials.find((material) => material.id === id)
}

const hiddenFromCollection = new Set([
  'new-tropez-cemento',
  'tropez-cemento',
  'mopez-cemento',
  'anapo-grafite',
  'anaro-graffite',
])

function normalizeCollectionName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const collectionMaterials: Material[] = materials
  .filter((material) => {
    const normalizedName = normalizeCollectionName(material.name)

    // Valentino catalogue exclusions.
    if (material.brandId === 'valentino') {
      return !hiddenFromCollection.has(normalizedName)
    }

    // Roman verified catalogue only.
    if (material.brandId === 'roman') {
      return getVerifiedRomanName(material.name) !== null
    }

    // Other brands remain unchanged.
    return true
  })
  .map((material) => {
    if (material.brandId !== 'roman') {
      return material
    }

    return {
      ...material,
      name: getVerifiedRomanName(material.name) ?? material.name,
    }
  })
