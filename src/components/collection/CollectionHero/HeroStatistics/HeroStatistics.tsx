import { useTranslation } from 'react-i18next'

import { brands } from '../../../../data/brands'

import type { Material } from '../../../../types/material'

import AnimatedCounter from '../../../common/AnimatedCounter/AnimatedCounter'

import styles from './HeroStatistics.module.css'

interface HeroStatisticsProps {
  materials: Material[]
  activeBrand: string
}

export default function HeroStatistics({
  materials,
  activeBrand,
}: HeroStatisticsProps) {
  const { t } = useTranslation()

  const brandCount = activeBrand === 'all' ? brands.length : 1

  const statistics = [
    {
      id: 'materials',
      label: t('catalogue.statistics.materials'),
      value: materials.length,
    },
    {
      id: 'brands',
      label: t('catalogue.statistics.brands'),
      value: brandCount,
    },
  ]

  if (activeBrand === 'all') {
    statistics.push({
      id: 'locations',
      label: t('catalogue.statistics.locations'),
      value: 2,
    })
  }

  return (
    <div className={styles.statistics}>
      {statistics.map((item, index) => (
        <div key={item.id} className={styles.item}>
          <span className={styles.value}>
            <AnimatedCounter
              key={`${activeBrand}-${item.id}`}
              value={item.value}
              duration={1.9}
              delay={0.2 + index * 0.18}
              minimumDigits={2}
            />
          </span>

          <span className={styles.label}>{item.label}</span>
        </div>
      ))}
    </div>
  )
}
