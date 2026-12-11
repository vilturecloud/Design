export const romanVerifiedNames: Record<string, string> = {
  'Spezia Grigio': 'dSpezia Grigio',
  'Spezia Perla': 'dSpezia Perla',
  'Poplar Beige': 'dPoplar Beige',
  'Salvador White': 'dSalvadori White',
  'Alerdeen Grey': 'Aberdeen Grey',
  'Maine Grigio': 'dMaine Grigio',
  'Stanford Charcoal': 'dStanford Charcoal',
  'Stanford Perla': 'dStanford Perla',
  'Castellum Perla': 'dCastellum Perla',
  'Castellum Grigio': 'dCastellum Grigio',
  'Blizzard Perla': 'dBlizzard Perla',
  'Blizzard Grigio': 'dBlizzard Grigio',
  'Ginostra Charcoal': 'dGinostra Charcoal',
  'Ginostra Parla': 'dGinostra Perla',
  'Meranti Rosato': 'dMeranti Rosato',
  'Lumber Beige': 'dLumber Beige',
  'Lumber Brown': 'dLumber Brown',
  'Alder Mahogant': 'dAlder Mahogany',
  'Tectona Walnut': 'dTectona Walnut',
  'Bangka Grey': 'dBangka Grey',
  'Travessa Cube': 'dTravessa Cube',
  'Fingal Charcoal': 'dFingal Charcoal',
}

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '')
}

export function getVerifiedRomanName(name: string): string | null {
  const normalized = normalizeName(name)

  for (const [original, official] of Object.entries(romanVerifiedNames)) {
    if (
      normalizeName(original) === normalized ||
      normalizeName(official) === normalized
    ) {
      return official
    }
  }

  return null
}

export function isRomanVerified(name: string): boolean {
  return getVerifiedRomanName(name) !== null
}
