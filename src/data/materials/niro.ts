import type { Material } from "../../types/material";

import { createCatalogueMaterial } from "../../utils/catalogueFactory";

const niroIndex = [
  ["GCIM09", "Nero", "Cimento", "concrete", "gcim09-nero"],
  ["GLX40", "Mega Grey", "Lux", null, "glx40-mega-grey"],
  ["GML02", "Opal Gray", "Murale", "stone", "gml02-opal-gray"],
  ["GIP03", "Beola Grey", "I'Pietra", "stone", "gip03-beola-grey"],
  ["GNP08", "Manggaran 01", "Nuswapada", "decorative", "gnp08-manggaran-01"],
  ["GUR01", "Paris", "Urbane", "concrete", "gur01-paris"],
  ["GFN01", "Ash White", "Finewood", "wood", "gfn01-ash-white"],
  ["GNL01", "Branco", "Granulo", "terrazzo", "gnl01-branco"],
  ["GEG01", "Perla", "Bergamo", "stone", "geg01-perla"],
] as const;

export const niroMaterials: Material[] = niroIndex.map(
  ([code, name, collection, category, slug]) =>
    createCatalogueMaterial({
      id: code.toLowerCase(),
      name,
      brandId: "niro",

      collection,

      category: category ?? undefined,

      sourceUrl: `https://www.nirogranite.co.id/product/${slug}/`,

      verifiedAt: "2026-12-10",

      variants: [
        {
          code,
        },
      ],
    }),
);
