import type { BrandId } from "../../types/brand";

import { valentinoWarehouseNames, valentinoOriginalNames } from "./valentino";

import { romanWarehouseNames } from "./roman";
import { infinitiWarehouseNames } from "./infiniti";

export interface WarehouseRecord {
  id: string;
  brandId: BrandId;
  materialName: string;
  originalName: string;
  location: "warehouse";
  quantity: number | null;
  rack: string | null;
  slot: string | null;
  inventoryChecked: boolean;
  source: string;
}

export function normalizeMaterialName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createWarehouseRecords(
  brandId: BrandId,
  names: string[],
  originalNames: Record<string, string> = {},
): WarehouseRecord[] {
  return names.map((name) => ({
    id: `warehouse-${brandId}-${normalizeMaterialName(name)}`,
    brandId,
    materialName: name,
    originalName: originalNames[name] ?? name,
    location: "warehouse",
    quantity: null,
    rack: null,
    slot: null,
    inventoryChecked: false,
    source: "Company warehouse list - 17 November",
  }));
}

export const warehouseRecords: WarehouseRecord[] = [
  ...createWarehouseRecords(
    "valentino",
    valentinoWarehouseNames,
    valentinoOriginalNames,
  ),

  ...createWarehouseRecords("roman", romanWarehouseNames),

  ...createWarehouseRecords("infiniti", infinitiWarehouseNames),
];

export function getWarehouseRecord(brandId: BrandId, materialName: string) {
  return warehouseRecords.find(
    (record) =>
      record.brandId === brandId &&
      normalizeMaterialName(record.materialName) ===
        normalizeMaterialName(materialName),
  );
}

export function getWarehouseRecordsByBrand(brandId: BrandId) {
  return warehouseRecords.filter((record) => record.brandId === brandId);
}
