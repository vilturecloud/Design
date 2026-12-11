import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from 'lucide-react'

import { motion, useReducedMotion } from 'framer-motion'

import type { Brand } from '../../../types/brand'

import { brands } from '../../../data/brands'

import BrandLogo from '../BrandLogo/BrandLogo'

import styles from './BrandOverview.module.css'

import AnimatedCounter from '../../common/AnimatedCounter/AnimatedCounter'

interface BrandOverviewProps {
  brand: Brand
  productCount: number
}

export default function BrandOverview({
  brand,
  productCount,
}: BrandOverviewProps) {
  const { t } = useTranslation()

  const reduceMotion = useReducedMotion()

  const brandIndex = brands.findIndex((item) => item.id === brand.id) + 1

  return (
    <motion.section
      key={brand.id}
      className={styles.overview}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {/* TOP METADATA */}

      <div className={styles.header}>
        <span className={styles.eyebrow}>
          JATI. / {t('catalogue.brandCollection')}
        </span>

        <span className={styles.index}>
          {String(brandIndex).padStart(2, '0')}
          {' / '}
          {String(brands.length).padStart(2, '0')}
        </span>
      </div>

      {/* BRAND MONUMENT */}

      <div className={styles.monument}>
        <BrandLogo brand={brand} />

        <h2 className={styles.name}>
          {t('catalogue.brandMonumentTitle', {
            brand: brand.name,
          })}
        </h2>
      </div>

      {/* CATALOGUE FOOTER */}

      <div className={styles.footer}>
        <div className={styles.statistics}>
          <strong className={styles.number}>
            <AnimatedCounter
              key={brand.id}
              value={productCount}
              duration={1.9}
              delay={0.2}
              minimumDigits={2}
            />
          </strong>

          <span className={styles.statLabel}>
            {t('catalogue.statistics.materials')}
          </span>
        </div>

        <span className={styles.notice}>
          {t('catalogue.collectionCoverage')}
        </span>

        <a
          className={styles.catalogueLink}
          href={brand.catalogueUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('catalogue.browseOfficialCatalogue')}

          <ArrowUpRight size={14} strokeWidth={1.5} />
        </a>
      </div>
    </motion.section>
  )
}
