import type { Material, MaterialVariant } from "../../types/material";

import { createCatalogueMaterial } from "../../utils/catalogueFactory";

const ashfordBlackVariants: MaterialVariant[] = [
  {
    id: "valentino-ashford-black-600-600",
    productCode: null,

    dimensions: {
      width: 600,
      height: 600,
      thickness: null,
      unit: "mm",
    },

    finish: "Radiant Gloss",
    features: ["Random Faces"],

    inventoryChecked: false,
    stocks: [],
  },
  {
    id: "valentino-ashford-black-1200-600",
    productCode: null,

    dimensions: {
      width: 1200,
      height: 600,
      thickness: null,
      unit: "mm",
    },

    finish: "Radiant Gloss",
    features: [],

    inventoryChecked: false,
    stocks: [],
  },
  {
    id: "valentino-ashford-black-1600-800",
    productCode: null,

    dimensions: {
      width: 1600,
      height: 800,
      thickness: null,
      unit: "mm",
    },

    finish: "Radiant Gloss",
    features: [],

    inventoryChecked: false,
    stocks: [],
  },
  {
    id: "valentino-ashford-black-2400-1200",
    productCode: null,

    dimensions: {
      width: 2400,
      height: 1200,
      thickness: null,
      unit: "mm",
    },

    finish: "Radiant Gloss",
    features: [],

    inventoryChecked: false,
    stocks: [],
  },
];

export const valentinoMaterials: Material[] = [
  {
    id: "valentino-ashford-black",

    code: null,
    name: "Ashford Black",
    brandId: "valentino",

    collection: null,

    type: null,
    category: null,

    color: null,

    description: null,

    applications: [],
    images: [],

    variants: ashfordBlackVariants,

    supplierId: null,

    source: {
      url: "https://www.valentinogroup.id/products/ashford-black",
      verifiedAt: "2026-12-10",
    },

    createdAt: "2026-12-10",
    updatedAt: "2026-12-10",
  },
];

const verifiedAt = "2026-12-10";

const catalogueUrl =
  "https://www.valentinogroup.id/products?brand=Valentino+Gress";

const indexedProducts = [
  ["orobico-grey", "Orobico Grey"],
  ["alpinus-brown", "Alpinus Brown"],
  ["arabesco-brown", "Arabesco Brown"],
  ["arosa-grey", "Arosa Grey"],
  ["flusso-beige", "Flusso Beige"],
  ["balos-beige", "Balos Beige"],
  ["black-balmain", "Black Balmain"],
  ["bonita-grey", "Bonita Grey"],
  ["cappucino-beige", "Cappucino Beige"],
  ["cementum-grigio", "Cementum Grigio"],
  ["coppacabbana-beige", "Coppacabbana Beige"],
  ["graton-bianco", "Graton Bianco"],
  ["graton-grey", "Graton Grey"],
  ["davos-bianco", "Davos Bianco"],
  ["graton-black", "Graton Black"],
  ["grey-nordic", "Grey Nordic"],
  ["hermes-grey", "Hermes Grey"],
  ["manhattan-grey", "Manhattan Grey"],
  ["marmer-italiana", "Marmer Italiana"],
  ["monte-cream", "Monte Cream"],
  ["monte-grey", "Monte Grey"],
  ["neptune-black", "Neptune Black"],
  ["neptune-brown", "Neptune Brown"],
  ["neptune-grey", "Neptune Grey"],
  ["tordera-grey", "Tordera Grey"],
];

valentinoMaterials.push(
  createCatalogueMaterial({
    id: "orobico-brown",
    name: "Orobico Brown",
    brandId: "valentino",

    sourceUrl: "https://www.valentinogroup.id/products/orobico-brown",

    verifiedAt,

    variants: [
      {
        width: 600,
        height: 600,
        finish: "Radiant Gloss",
      },
      {
        width: 1200,
        height: 600,
        finish: "Radiant Gloss",
      },
      {
        width: 1500,
        height: 750,
        finish: "Radiant Gloss",
      },
    ],
  }),

  createCatalogueMaterial({
    id: "bianco-andes",
    name: "Bianco Andes",
    brandId: "valentino",

    sourceUrl: "https://www.valentinogroup.id/products/bianco-andes",

    verifiedAt,

    variants: [
      {
        width: 600,
        height: 600,
        finish: "Radiant Gloss",
      },
      {
        width: 1200,
        height: 600,
        finish: "Radiant Gloss",
      },
    ],
  }),

  ...indexedProducts.map(([id, name]) =>
    createCatalogueMaterial({
      id,
      name,
      brandId: "valentino",
      sourceUrl: catalogueUrl,
      verifiedAt,
    }),
  ),
);
