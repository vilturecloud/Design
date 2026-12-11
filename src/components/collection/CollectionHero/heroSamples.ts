import type { Material } from '../../../types/material'
import type { BrandId } from '../../../types/brand'
import niroDummy from '../../../assets/images/showroom/placeholders/niro-dummy.svg'

export interface HeroSample {
  id: string
  name: string
  image: string
  brandId: BrandId
  brandName: string
}

const featuredBrands: BrandId[] = ['valentino', 'roman', 'niro']

const brandNames: Record<BrandId, string> = {
  valentino: 'Valentino Gress',
  roman: 'Roman',
  niro: 'Niro Granite',
  platinum: 'Platinum Ceramics',
  lifestone: 'Life Stone',
  infiniti: 'Infiniti',
}

const featuredMaterials: Partial<Record<BrandId, string[]>> = {
  valentino: ['Silver Travertine', 'Black Balmain', 'Blue Venato'],

  roman: ['dStanford Charcoal', 'dSpezia Perla', 'dLumber Brown'],
}

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '')
}

function getAvailableSamples(materials: Material[]): HeroSample[] {
  const samples: HeroSample[] = []

  for (const material of materials) {
    const image = material.images.find((item) => item.type === 'product')?.url

    if (!image) continue

    samples.push({
      id: material.id,
      name: material.name,
      image,
      brandId: material.brandId,
      brandName: brandNames[material.brandId],
    })
  }

  return [...new Map(samples.map((sample) => [sample.image, sample])).values()]
}

function selectBrandSamples(
  samples: HeroSample[],
  brandId: BrandId,
  limit: number,
): HeroSample[] {
  const available = samples.filter((sample) => sample.brandId === brandId)

  const preferred = featuredMaterials[brandId] ?? []

  const selected: HeroSample[] = []

  for (const name of preferred) {
    const match = available.find(
      (sample) => normalize(sample.name) === normalize(name),
    )

    if (match && !selected.includes(match)) {
      selected.push(match)
    }
  }

  for (const sample of available) {
    if (!selected.includes(sample)) {
      selected.push(sample)
    }
  }

  return selected.slice(0, limit)
}

export function getHeroSamples(
  materials: Material[],
  activeBrand: string,
): HeroSample[] {
  const samples = getAvailableSamples(materials)

  const niroPlaceholder: HeroSample = {
    id: 'hero-niro-placeholder',
    name: 'Decorative Placeholder',
    image: niroDummy,
    brandId: 'niro',
    brandName: 'Niro Granite',
  }

  if (activeBrand === 'all') {
    return featuredBrands.flatMap((brandId) => {
      const selected = selectBrandSamples(samples, brandId, 1)

      if (brandId === 'niro' && selected.length === 0) {
        return [niroPlaceholder]
      }

      return selected
    })
  }

  const selected = selectBrandSamples(samples, activeBrand as BrandId, 3)

  if (activeBrand === 'niro' && selected.length === 0) {
    return [niroPlaceholder]
  }

  return selected
}
