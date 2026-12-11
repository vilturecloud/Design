import type { Material } from "../types/material";

import { warehouseRecords, normalizeMaterialName } from "../data/warehouse";

export function mergeWarehouseMaterials(catalogue: Material[]): Material[] {
  const merged = [...catalogue];

  for (const record of warehouseRecords) {
    const slug = normalizeMaterialName(record.materialName);

    const existing = merged.find(
      (material) =>
        material.brandId === record.brandId &&
        normalizeMaterialName(material.name) === slug,
    );

    if (existing) continue;

    merged.push({
      id: `${record.brandId}-${slug}`,

      code: null,

      name: record.materialName,
      brandId: record.brandId,

      collection: null,
      type: null,
      category: null,
      color: null,

      description: null,

      applications: [],
      images: [],
      variants: [],

      supplierId: null,

      source: {
        url: "",
        verifiedAt: "",
      },

      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  return merged;
}
