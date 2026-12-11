import type { Material } from "../../types/material";

import { createCatalogueMaterial } from "../../utils/catalogueFactory";

export const platinumMaterials: Material[] = [
  {
    id: "platinum-sabina-brown",

    code: null,
    name: "Sabina Brown",
    brandId: "platinum",

    collection: null,

    type: null,
    category: "stone",

    color: "Brown",
    description: null,

    applications: ["floor"],

    images: [],

    variants: [
      {
        id: "platinum-sabina-brown-600-600",

        productCode: null,

        dimensions: {
          width: 600,
          height: 600,
          thickness: null,
          unit: "mm",
        },

        finish: "Glossy",

        features: ["Rectified"],

        inventoryChecked: false,
        stocks: [],
      },
    ],

    supplierId: null,

    source: {
      url: "https://platinumceramics.com/product/sabina-brown",
      verifiedAt: "2026-12-10",
    },

    createdAt: "2026-12-10",
    updatedAt: "2026-12-10",
  },
];

platinumMaterials.push(
  createCatalogueMaterial({
    id: "sadillac-black",
    name: "Sadillac Black",
    brandId: "platinum",

    category: "marble",
    color: "Black",

    applications: ["floor"],

    sourceUrl: "https://platinumceramics.com/product/sadillac-black",

    verifiedAt: "2026-12-10",

    variants: [
      {
        width: 600,
        height: 600,
        finish: "Glossy",
        features: ["Rectified"],
      },
    ],
  }),

  createCatalogueMaterial({
    id: "sagrada-brown",
    name: "Sagrada Brown",
    brandId: "platinum",

    color: "Brown",

    applications: ["floor"],

    sourceUrl: "https://platinumceramics.com/sagrada-brown",

    verifiedAt: "2026-12-10",

    variants: [
      {
        width: 600,
        height: 600,
        finish: "Glossy",
        features: ["Rectified"],
      },
    ],
  }),
);
