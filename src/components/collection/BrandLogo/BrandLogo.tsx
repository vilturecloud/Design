import { useState } from 'react'

import type { Brand } from '../../../types/brand'

import { getBrandLogo } from '../../../data/brandLogos'

import styles from './BrandLogo.module.css'

interface BrandLogoProps {
  brand: Brand
}

export default function BrandLogo({ brand }: BrandLogoProps) {
  const [failedSource, setFailedSource] = useState<string | null>(null)

  const logo = getBrandLogo(brand.id)

  if (!logo || failedSource === logo) {
    return null
  }

  return (
    <div className={styles.container} data-brand={brand.id}>
      <img
        className={styles.logo}
        src={logo}
        alt={`${brand.name} logo`}
        decoding="async"
        draggable={false}
        onError={() => setFailedSource(logo)}
      />
    </div>
  )
}
