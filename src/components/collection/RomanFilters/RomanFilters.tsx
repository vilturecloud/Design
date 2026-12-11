import type { RomanFamilyFilter, RomanSortOption } from '../../../types/roman'

import {
  romanProductFamilies,
  romanMetadata,
} from '../../../data/romanCategories'

import styles from './RomanFilters.module.css'

interface RomanFiltersProps {
  family: RomanFamilyFilter
  category: string
  sort: RomanSortOption

  availableCategories: string[]

  onFamilyChange: (value: RomanFamilyFilter) => void

  onCategoryChange: (value: string) => void

  onSortChange: (value: RomanSortOption) => void
}

const availableFamilies = new Set(
  romanMetadata.map((product) => product.family),
)

const visibleFamilies = romanProductFamilies.filter(
  (item) => item.value === 'all' || availableFamilies.has(item.value),
)

export default function RomanFilters({
  family,
  category,
  sort,
  availableCategories,
  onFamilyChange,
  onCategoryChange,
  onSortChange,
}: RomanFiltersProps) {
  return (
    <div className={styles.filters}>
      <label className={styles.field}>
        <span className={styles.label}>Product Family</span>

        <select
          className={styles.select}
          value={family}
          onChange={(event) =>
            onFamilyChange(event.target.value as RomanFamilyFilter)
          }
        >
          {visibleFamilies.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Design</span>

        <select
          className={styles.select}
          value={category}
          disabled={availableCategories.length === 0}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="all">All Designs</option>

          {availableCategories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Sort By</span>

        <select
          className={styles.select}
          value={sort}
          onChange={(event) =>
            onSortChange(event.target.value as RomanSortOption)
          }
        >
          <option value="name-asc">Name A–Z</option>

          <option value="name-desc">Name Z–A</option>
        </select>
      </label>
    </div>
  )
}
