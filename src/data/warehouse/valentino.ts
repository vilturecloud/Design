export const valentinoWarehouseNames = [
  'Black Balmain',
  'Silver Travertine',
  'Colombia White',
  'Bulgari Dark Grey',
  'Fantasy Black',
  'Blue Venato',
  'New Tropez Cemento',
  'Frizo Cenere',
  'Blue Pearl',
  'Royal White',
  'Bulgari Grey',
  'Rezko Grey',
  'Emperador Grey',
  'Porto Dark Grey',
  'Apolion Black',
  'Volta Brown Rust',
  'Anapo Grafite',
  'Graton Bianco',
  'Amarylis Grey',
  'Graton Black',
  'Volta Grey Rust',
  'Veneto Cenere',
  'Regal Travertino Grey',
  'Urban Perla',
  'Cortina White',
]

// Preserve the original warehouse names.
export const valentinoOriginalNames: Record<string, string> = {
  'Colombia White': 'Colombo White',
  'Anapo Grafite': 'Anaro Graffite',
  'New Tropez Cemento': 'Mopez Cemento',
  'Regal Travertino Grey': 'Regal Travertiano Grey',
  'Urban Perla': 'Urban Perca',
  'Veneto Cenere': 'Venetto Cenere',
  'Volta Grey Rust': 'Volta Grey Rush',
  'Porto Dark Grey': 'New Porto Dark Grey',
}

export type NameCorrectionStatus =
  'catalogue-verified' | 'probable-sample-match' | 'pending-verification'

export const valentinoNameCorrections = [
  {
    originalName: 'Anaro Graffite',
    officialName: 'Anapo Grafite',
    status: 'probable-sample-match',
  },
  {
    originalName: 'Blue Venato',
    officialName: 'Blue Venato',
    status: 'catalogue-verified',
  },
  {
    originalName: 'Mopez Cemento',
    officialName: 'New Tropez Cemento',
    status: 'probable-sample-match',
  },
  {
    originalName: 'New Porto Dark Grey',
    officialName: 'New Porto Dark Grey',
    status: 'pending-verification',
  },
  {
    originalName: 'Regal Travertiano Grey',
    officialName: 'Regal Travertino Grey',
    status: 'catalogue-verified',
  },
  {
    originalName: 'Urban Perca',
    officialName: 'Urban Perla',
    status: 'probable-sample-match',
  },
  {
    originalName: 'Venetto Cenere',
    officialName: 'Veneto Cenere',
    status: 'catalogue-verified',
  },
  {
    originalName: 'Volta Grey Rush',
    officialName: 'Volta Grey Rust',
    status: 'catalogue-verified',
  },
  {
    originalName: 'Colombo White',
    officialName: 'Colombia White',
    status: 'probable-sample-match',
  },
]

export const valentinoWarehouseFinishes = {
  'Bulgari Grey': {
    confirmed: ['Polished'],
    pendingVerification: ['.P', '.M'],
  },
  'Urban Perla': {
    confirmed: [],
    pendingVerification: ['Matt'],
  },
}
