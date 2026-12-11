import type { BrandId } from '../types/brand'

const logoAssets = import.meta.glob<string>(
  '/src/assets/images/brands/*.{svg,png,webp,jpg,jpeg}',
  {
    eager: true,
    query: '?url',
    import: 'default',
  },
)

const extensions = ['svg', 'png', 'webp', 'jpg', 'jpeg']

export function getBrandLogo(brandId: BrandId): string | null {
  for (const extension of extensions) {
    const path = `/src/assets/images/brands/${brandId}.${extension}`

    const logo = logoAssets[path]

    if (logo) {
      return logo
    }
  }

  return null
}
