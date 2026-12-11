export type RomanProductFamily =
  'romangranit' | 'ceramic' | 'mozaik' | 'special' | 'unclassified'

export type RomanFamilyFilter = 'all' | RomanProductFamily

export type RomanSortOption = 'name-asc' | 'name-desc'

export interface RomanClassification {
  family: RomanProductFamily
  category: string | null
}

export interface RomanProductMetadata {
  slug: string
  warehouseName: string
  officialName: string
  productCode: string

  family: RomanProductFamily
  familyLabel: string

  design: string | null
  collection: string | null
  color: string | null

  surface: string | null
  size: string | null

  dimensions: {
    width: number
    height: number
    thickness: number | null
    unit: 'mm'
  } | null

  features: string[]

  faceVariation: string | null
  slipResistance: string | null
  scratchResistance: string | null

  sourceUrl: string
}
