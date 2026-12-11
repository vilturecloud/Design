import { useState } from 'react'

import type { Material } from '../types/material'

import { getBrandById } from '../data/brands'

import { getRomanMetadata } from '../data/romanCategories'

function normalizeSearch(value: string): string {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
}

function getSearchableText(material: Material): string {
  const brand = getBrandById(material.brandId)

  const romanMetadata =
    material.brandId === 'roman' ? getRomanMetadata(material.name) : null

  return normalizeSearch(
    [
      material.name,
      material.code,
      material.collection,
      material.category,
      material.type,
      material.color,

      brand?.name,
      brand?.shortName,

      romanMetadata?.warehouseName,
      romanMetadata?.officialName,
      romanMetadata?.productCode,
      romanMetadata?.familyLabel,
      romanMetadata?.design,
      romanMetadata?.collection,
      romanMetadata?.color,
      romanMetadata?.surface,

      ...material.variants.map((variant) => variant.productCode),

      ...material.variants.map((variant) => variant.finish),
    ]
      .filter(Boolean)
      .join(' '),
  )
}

export function useCollectionSearch() {
  const [query, setQuery] = useState('')

  function clearSearch() {
    setQuery('')
  }

  function filterBySearch(materials: Material[]): Material[] {
    const keywords = query
      .trim()
      .split(/\s+/)
      .map(normalizeSearch)
      .filter(Boolean)

    if (keywords.length === 0) {
      return materials
    }

    return materials.filter((material) => {
      const searchableText = getSearchableText(material)

      return keywords.every((keyword) => searchableText.includes(keyword))
    })
  }

  return {
    query,
    setQuery,
    clearSearch,
    filterBySearch,
    hasQuery: query.trim().length > 0,
  }
}
