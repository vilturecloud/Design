import type { BrandId } from "../types/brand";

import type {
  Material,
  MaterialCategory,
  MaterialType,
  MaterialApplication,
  MaterialVariant,
} from "../types/material";

interface CatalogueVariantInput {
  code?: string;
  width?: number;
  height?: number;
  thickness?: number;
  finish?: string;
  features?: string[];
}

interface CatalogueProductInput {
  id: string;
  name: string;
  brandId: BrandId;

  collection?: string;
  type?: MaterialType;
  category?: MaterialCategory;
  color?: string;

  applications?: MaterialApplication[];

  sourceUrl: string;
  verifiedAt: string;

  variants?: CatalogueVariantInput[];
}

export function createCatalogueMaterial(
  input: CatalogueProductInput,
): Material {
  const materialId = `${input.brandId}-${input.id}`;

  const variants: MaterialVariant[] = (input.variants ?? []).map(
    (variant, index) => ({
      id: `${materialId}-${index + 1}`,

      productCode: variant.code ?? null,

      dimensions:
        variant.width != null && variant.height != null
          ? {
              width: variant.width,
              height: variant.height,
              thickness: variant.thickness ?? null,
              unit: "mm",
            }
          : null,

      finish: variant.finish ?? null,
      features: variant.features ?? [],

      inventoryChecked: false,
      stocks: [],
    }),
  );

  return {
    id: materialId,

    code: null,
    name: input.name,
    brandId: input.brandId,

    collection: input.collection ?? null,
    type: input.type ?? null,
    category: input.category ?? null,
    color: input.color ?? null,

    description: null,

    applications: input.applications ?? [],
    images: [],

    variants,

    supplierId: null,

    source: {
      url: input.sourceUrl,
      verifiedAt: input.verifiedAt,
    },

    createdAt: input.verifiedAt,
    updatedAt: input.verifiedAt,
  };
}
