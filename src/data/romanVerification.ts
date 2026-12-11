export const romanVerifiedNames: Record<string, string> = {
  "Aguilar Machiato": "dAguilar Machiato",
  "Antica Ornament": "dAntica Ornament",
  "Archaic Grigio": "dArchaic Grigio",
  "Bangka Fossil": "dBangka Fossil",
  "Bangka Grey": "dBangka Grey",
  "Blizzard Avorio": "dBlizzard Avorio",
  "Blizzard Grigio": "dBlizzard Grigio",
  "Blizzard Perla": "dBlizzard Perla",
  "Castellum Grigio": "dCastellum Grigio",
  "Castellum Perla": "dCastellum Perla",
  "Ceylon Pine": "dCeylon Pine",
  "Concreto Charcoal": "dConcreto Charcoal",
  "Crenata Maple": "dCrenata Maple",
  "Faenza Terra": "Faenza Terra",
  "Fingal Charcoal": "dFingal Charcoal",
  "Gaudy Forte": "dGaudy Forte",
  "Ginostra Charcoal": "dGinostra Charcoal",
  "Hakodate Grey": "dHakodate Grey",
  "Helsinki Bone": "dHelsinki Bone",
  "Jati Bruno": "dJati Bruno",
  "Jeju Black": "dJeju Black",
  "Jeju Grey": "dJeju Grey",
  "Lumber Beige": "dLumber Beige",
  "Lumber Brown": "dLumber Brown",
  "Maine Grigio": "dMaine Grigio",
  "Melbourne White": "dMelbourne White",
  "Meranti Rosato": "dMeranti Rosato",
  "Oslo Cenere": "Oslo Cenere",
  "Oslo Charcoal": "Oslo Charcoal",
  "Padua Grigio": "dPadua Grigio",
  "Piccadilly Taupe": "dPiccadilly Taupe",
  "Poplar Beige": "dPoplar Beige",
  "Pozlana Dark": "dPozlana Dark",
  "Randers Charcoal": "dRanders Charcoal",
  "Randers Grey": "dRanders Grey",
  "Ravelin Mountain": "dRavelin Mountain",
  "Ritz Bone": "dRitz Bone",
  "Rovere Rosato": "dRovere Rosato",
  "Spezia Perla": "dSpezia Perla",
  "Stanford Charcoal": "dStanford Charcoal",
  "Stanford Perla": "dStanford Perla",
  "Tectona Walnut": "dTectona Walnut",
  "Travessa Cube": "dTravessa Cube",
  "Vancouver Bone": "dVancouver Bone"
};


function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "");
}

export function getVerifiedRomanName(
  name: string,
): string | null {
  const normalized = normalizeName(name);

  for (const [original, official] of Object.entries(
    romanVerifiedNames,
  )) {
    if (
      normalizeName(original) === normalized ||
      normalizeName(official) === normalized
    ) {
      return official;
    }
  }

  return null;
}

export function isRomanVerified(name: string): boolean {
  return getVerifiedRomanName(name) !== null;
}
