import { useState } from 'react'

import type { Material } from '../types/material'

import type { RomanFamilyFilter, RomanSortOption } from '../types/roman'

import {
  getRomanDesigns,
  getRomanClassification,
} from '../data/romanCategories'

export function useRomanFilters() {
  const [family, setFamily] = useState<RomanFamilyFilter>('all')

  const [category, setCategory] = useState('all')

  const [sort, setSort] = useState<RomanSortOption>('name-asc')

  const availableCategories = getRomanDesigns(family)

  function changeFamily(value: RomanFamilyFilter) {
    setFamily(value)
    setCategory('all')
  }

  function resetFilters() {
    setFamily('all')
    setCategory('all')
    setSort('name-asc')
  }

  function filterMaterials(materials: Material[]): Material[] {
    return materials
      .filter((material) => {
        if (material.brandId !== 'roman') {
          return true
        }

        const classification = getRomanClassification(material.name)

        const matchesFamily =
          family === 'all' || classification.family === family

        const matchesCategory =
          category === 'all' || classification.category === category

        return matchesFamily && matchesCategory
      })
      .sort((first, second) =>
        sort === 'name-desc'
          ? second.name.localeCompare(first.name)
          : first.name.localeCompare(second.name),
      )
  }

  return {
    family,
    category,
    sort,
    availableCategories,

    changeFamily,
    setCategory,
    setSort,
    resetFilters,
    filterMaterials,
  }
}
