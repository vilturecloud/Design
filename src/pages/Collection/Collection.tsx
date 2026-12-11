import { useTranslation } from 'react-i18next'

import { brands } from '../../data/brands'
import { collectionMaterials } from '../../data/materials'

import { useCatalogueBrand } from '../../hooks/useCatalogueBrand'
import { useRomanFilters } from '../../hooks/useRomanFilters'
import { useCollectionSearch } from '../../hooks/useCollectionSearch'

import BrandNavigation from '../../components/collection/BrandNavigation/BrandNavigation'
import BrandOverview from '../../components/collection/BrandOverview/BrandOverview'
import RomanFilters from '../../components/collection/RomanFilters/RomanFilters'
import CollectionSearch from '../../components/collection/CollectionSearch/CollectionSearch'
import MaterialCard from '../../components/material/MaterialCard/MaterialCard'
import CollectionHero from '../../components/collection/CollectionHero/CollectionHero'

import styles from './Collection.module.css'

export default function Collection() {
  const { t } = useTranslation()

  const { activeBrand, setActiveBrand } = useCatalogueBrand()

  const romanFilters = useRomanFilters()

  const search = useCollectionSearch()

  const isRoman = activeBrand === 'roman'

  const currentBrand = brands.find((brand) => brand.id === activeBrand)

  const brandMaterials = collectionMaterials.filter(
    (material) => activeBrand === 'all' || material.brandId === activeBrand,
  )

  const searchedMaterials = search.filterBySearch(brandMaterials)

  const filteredMaterials = isRoman
    ? romanFilters.filterMaterials(searchedMaterials)
    : [...searchedMaterials].sort((first, second) =>
        first.name.localeCompare(second.name),
      )

  const hasActiveFilters =
    search.hasQuery ||
    (isRoman &&
      (romanFilters.family !== 'all' || romanFilters.category !== 'all'))

  function clearAllFilters() {
    search.clearSearch()
    romanFilters.resetFilters()
  }

  return (
    <section className={styles.page}>
      <CollectionHero materials={brandMaterials} activeBrand={activeBrand} />

      <BrandNavigation
        activeBrand={activeBrand}
        onChange={(brand) => {
          clearAllFilters()
          setActiveBrand(brand)
        }}
        materials={collectionMaterials}
      />

      {currentBrand && (
        <BrandOverview
          brand={currentBrand}
          productCount={brandMaterials.length}
        />
      )}

      <CollectionSearch
        value={search.query}
        onChange={search.setQuery}
        onClear={search.clearSearch}
        brandName={currentBrand?.name}
      />

      {isRoman && (
        <RomanFilters
          family={romanFilters.family}
          category={romanFilters.category}
          sort={romanFilters.sort}
          availableCategories={romanFilters.availableCategories}
          onFamilyChange={romanFilters.changeFamily}
          onCategoryChange={romanFilters.setCategory}
          onSortChange={romanFilters.setSort}
        />
      )}

      <div className={styles.resultsBar} aria-live="polite">
        <span>
          {filteredMaterials.length} {t('catalogue.products')}
        </span>

        <span className={styles.notice}>
          {isRoman && romanFilters.sort === 'name-desc'
            ? 'Name / Z–A'
            : t('catalogue.sortName')}
        </span>
      </div>

      {filteredMaterials.length > 0 ? (
        <div className={styles.grid}>
          {filteredMaterials.map((material) => (
            <MaterialCard key={material.id} material={material} />
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          {hasActiveFilters ? (
            <>
              <h2>{t('catalogue.search.noResultsTitle')}</h2>

              <p>{t('catalogue.search.noResultsDescription')}</p>

              <button
                type="button"
                onClick={clearAllFilters}
                className="collection-reset-button"
              >
                {t('catalogue.search.clear')}
              </button>
            </>
          ) : (
            <>
              <h2>{currentBrand?.name}</h2>

              <p>{t('catalogue.cataloguePending')}</p>

              {currentBrand?.catalogueUrl && (
                <a
                  href={currentBrand.catalogueUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('catalogue.officialSource')} ↗
                </a>
              )}
            </>
          )}
        </div>
      )}

      <footer className={styles.dataNotice}>{t('catalogue.dataNotice')}</footer>
    </section>
  )
}
