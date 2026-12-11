import metadata from './romanMetadata.json'

import type {
  RomanProductFamily,
  RomanFamilyFilter,
  RomanClassification,
  RomanProductMetadata,
} from '../types/roman'

export const romanMetadata = metadata as RomanProductMetadata[]

export const romanProductFamilies = [
  {
    value: 'all',
    label: 'All Product Families',
  },
  {
    value: 'romangranit',
    label: 'Roman Granit',
  },
  {
    value: 'ceramic',
    label: 'Roman Classic',
  },
  {
    value: 'mozaik',
    label: 'Roman moZaik',
  },
  {
    value: 'special',
    label: 'Special Product',
  },
  {
    value: 'unclassified',
    label: 'Unclassified',
  },
] as const

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '')
}

const metadataIndex = new Map<string, RomanProductMetadata>()

for (const product of romanMetadata) {
  metadataIndex.set(normalizeName(product.officialName), product)

  metadataIndex.set(normalizeName(product.warehouseName), product)
}

export function getRomanMetadata(name: string): RomanProductMetadata | null {
  return metadataIndex.get(normalizeName(name)) ?? null
}

export function getRomanClassification(name: string): RomanClassification {
  const product = getRomanMetadata(name)

  if (!product) {
    return {
      family: 'unclassified',
      category: null,
    }
  }

  return {
    family: product.family,
    category: product.design,
  }
}

export function getRomanDesigns(family: RomanFamilyFilter = 'all'): string[] {
  const products = romanMetadata.filter(
    (product) => family === 'all' || product.family === family,
  )

  const designs = products
    .map((product) => product.design)
    .filter((design): design is string => Boolean(design))

  return [...new Set(designs)].sort((first, second) =>
    first.localeCompare(second),
  )
}

export const romanCategories: Record<RomanProductFamily, string[]> = {
  romangranit: getRomanDesigns('romangranit'),
  ceramic: getRomanDesigns('ceramic'),
  mozaik: getRomanDesigns('mozaik'),
  special: getRomanDesigns('special'),
  unclassified: [],
}
