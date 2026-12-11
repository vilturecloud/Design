import type { Material } from "../../types/material";

import { createCatalogueMaterial } from "../../utils/catalogueFactory";

export const romanMaterials: Material[] = [
  {
    id: "roman-dtravertine-crema",

    code: null,
    name: "dTravertine Crema",
    brandId: "roman",

    collection: "Stone Mood",

    type: "granite",
    category: "travertine",

    color: null,
    description: null,

    applications: ["wall"],
    images: [],

    variants: [
      {
        id: "roman-dtravertine-crema-1200-600",

        productCode: null,

        dimensions: {
          width: 1200,
          height: 600,
          thickness: null,
          unit: "mm",
        },

        finish: "Matt Satin",
        features: ["Random Faces"],

        inventoryChecked: false,
        stocks: [],
      },
    ],

    supplierId: null,

    source: {
      url: "https://roman.co.id/id/articles/6-ubin-granit-motif-travertine-terbaru-dari-roman-yang-mewah-dan-elegan/",
      verifiedAt: "2026-12-10",
    },

    createdAt: "2026-12-10",
    updatedAt: "2026-12-10",
  },
];

const romanCatalogueUrl =
  "https://roman.co.id/id/products?category=roman-granit";

const romanIndex = [
  ["Aberdeen Black", "GT609755FR", 600, 600],
  ["Aberdeen Grey", "GT609754FR", 600, 600],
  ["Alaska Day", "GT602215R", 600, 600],
  ["Alaska Night", "GT602216R", 600, 600],

  ["Arcamanik Beige", "GT603423R", 600, 600],
  ["Arcamanik Charcoal", "GT603424R", 600, 600],
  ["Arcamanik Grey", "GT603422R", 600, 600],

  ["Berastagi Beige", "GT1269885FR", 1200, 600],
  ["Berastagi Grey", "GT1269886FR", 1200, 600],

  ["Crema Classic", "GT632011R", 600, 300],

  ["dAbruzzo Grigio", "GT802217R", 800, 800],
  ["dAbruzzo Perla", "GT802216R", 800, 800],

  ["dAdonis Beige", "GT639757FR", 600, 300],
  ["dAgios Grey", "GT639753FR", 600, 300],

  ["Dago Black", "GT809471CFR", 800, 800],
  ["Dago Greige", "GT809470CFR", 800, 800],
  ["Dago Grey", "GT809472CFR", 800, 800],

  ["dAlder Mahogany", "GT612212R", 600, 150],
  ["dAlder Maple", "GT612210R", 600, 150],
  ["dAlder Wengue", "GT612213R", 600, 150],
] as const;

romanMaterials.push(
  ...romanIndex.map(([name, code, width, height]) => {
    const isArcamanik = name.startsWith("Arcamanik");

    return createCatalogueMaterial({
      id: code.toLowerCase(),
      name,
      brandId: "roman",

      collection: isArcamanik ? "Arcamanik" : undefined,

      category: isArcamanik ? "stone" : undefined,

      sourceUrl: isArcamanik
        ? "https://roman.co.id/en/collection/romangranit/arcamanik/"
        : romanCatalogueUrl,

      verifiedAt: "2026-12-10",

      variants: [
        {
          code,
          width,
          height,

          finish: isArcamanik ? "Matt" : undefined,

          features: isArcamanik ? ["Random Faces"] : [],
        },
      ],
    });
  }),
);
