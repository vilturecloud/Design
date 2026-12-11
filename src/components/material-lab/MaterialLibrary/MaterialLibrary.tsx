import { useMemo, useRef, useState } from 'react'

import { Search, ChevronLeft, ChevronRight, Check } from 'lucide-react'

import { useTranslation } from 'react-i18next'

import { brands } from '../../../data/brands'

import type { Material } from '../../../types/material'

import styles from './MaterialLibrary.module.css'

import {
  getMaterialTexture,
  hasMaterialTexture,
} from '../../../utils/material-lab/textureRegistry'

interface MaterialLibraryProps {
  materials: Material[]

  selectedMaterialId: string | null

  onSelect: (materialId: string) => void
}

export default function MaterialLibrary({
  materials,
  selectedMaterialId,
  onSelect,
}: MaterialLibraryProps) {
  const { t } = useTranslation()

  const trackRef = useRef<HTMLDivElement>(null)

  const [query, setQuery] = useState('')

  const [activeBrand, setActiveBrand] = useState('all')

  const availableMaterials = useMemo(
    () => materials.filter(hasMaterialTexture),
    [materials],
  )

  const filteredMaterials = useMemo(() => {
    const search = query.trim().toLowerCase()

    return availableMaterials
      .filter((material) => {
        const brand = brands.find((item) => item.id === material.brandId)

        const matchesBrand =
          activeBrand === 'all' || material.brandId === activeBrand

        const searchableText = [
          material.name,
          material.code,
          material.collection,
          brand?.name,
          ...material.variants.map((variant) => variant.productCode),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()

        return matchesBrand && searchableText.includes(search)
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  }, [availableMaterials, query, activeBrand])

  function scrollLibrary(direction: number) {
    trackRef.current?.scrollBy({
      left: direction * 500,
      behavior: 'smooth',
    })
  }

  return (
    <section className={styles.library}>
      <div className={styles.toolbar}>
        {/* LIBRARY TITLE */}

        <div className={styles.identity}>
          <h2 className={styles.title}>{t('materialLab.library')}</h2>

          <span className={styles.count}>
            {filteredMaterials.length} {t('catalogue.statistics.materials')}
          </span>
        </div>

        {/* SEARCH */}

        <div className={styles.search}>
          <Search size={16} strokeWidth={1.5} />

          <input
            type="search"
            value={query}
            aria-label={t('materialLab.search')}
            placeholder={t('materialLab.search')}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        {/* BRAND FILTER */}

        <select
          className={styles.brandFilter}
          value={activeBrand}
          aria-label={t('materialLab.allBrands')}
          onChange={(event) => setActiveBrand(event.target.value)}
        >
          <option value="all">{t('materialLab.allBrands')}</option>

          {brands.map((brand) => (
            <option key={brand.id} value={brand.id}>
              {brand.name}
            </option>
          ))}
        </select>

        {/* SCROLL CONTROLS */}

        <div className={styles.navigation}>
          <button
            type="button"
            aria-label="Scroll left"
            onClick={() => scrollLibrary(-1)}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Scroll right"
            onClick={() => scrollLibrary(1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* HORIZONTAL MATERIAL TRACK */}

      <div ref={trackRef} className={styles.track}>
        {filteredMaterials.map((material) => {
          const texture = getMaterialTexture(material)

          const brand = brands.find((item) => item.id === material.brandId)

          const selected = selectedMaterialId === material.id

          return (
            <button
              key={material.id}
              type="button"
              aria-pressed={selected}
              className={`${styles.material} ${
                selected ? styles.selected : ''
              }`}
              onClick={() => onSelect(material.id)}
            >
              <div className={styles.imageFrame}>
                <img
                  src={texture ?? undefined}
                  alt={material.name}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />

                {selected && (
                  <span className={styles.check}>
                    <Check size={14} strokeWidth={1.5} />
                  </span>
                )}
              </div>

              <span className={styles.brand}>{brand?.shortName}</span>

              <strong className={styles.name}>{material.name}</strong>
            </button>
          )
        })}

        {filteredMaterials.length === 0 && (
          <p className={styles.empty}>{t('materialLab.noMaterials')}</p>
        )}
      </div>
    </section>
  )
}
