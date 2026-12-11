import type { BrandId } from "./brand";

export type MaterialCategory =
  | "marble"
  | "stone"
  | "travertine"
  | "concrete"
  | "terrazzo"
  | "wood"
  | "solid"
  | "decorative"
  | "onyx"
  | "granite"
  | "other";

export type MaterialType =
  | "ceramic"
  | "porcelain"
  | "granite"
  | "sintered-stone"
  | "natural-stone"
  | "other";

export type MaterialApplication = "floor" | "wall" | "countertop" | "outdoor";

export type MaterialImageType = "product" | "pattern" | "application";

export type StorageLocation = "office" | "warehouse";

export type MaterialStatus =
  | "available"
  | "low-stock"
  | "borrowed"
  | "in-transit"
  | "unavailable"
  | "not-checked";

export interface MaterialDimension {
  width: number;
  height: number;
  thickness: number | null;
  unit: "mm";
}

export interface MaterialImage {
  id: string;
  url: string;
  type: MaterialImageType;
  alt: string;
  sourceUrl: string;
}

export interface MaterialStock {
  id: string;
  location: StorageLocation;
  rack: string | null;
  slot: string | null;

  quantity: number;
  borrowed: number;
  inTransit: number;
}

export interface MaterialVariant {
  id: string;

  productCode: string | null;

  dimensions: MaterialDimension | null;

  finish: string | null;

  features: string[];

  inventoryChecked: boolean;

  stocks: MaterialStock[];
}

export interface MaterialSource {
  url: string;
  verifiedAt: string;
}

export interface Material {
  id: string;
  code: string | null;

  name: string;
  brandId: BrandId;

  collection: string | null;

  type: MaterialType | null;
  category: MaterialCategory | null;

  color: string | null;

  description: {
    en: string;
    id: string;
  } | null;

  applications: MaterialApplication[];

  images: MaterialImage[];

  variants: MaterialVariant[];

  supplierId: string | null;

  source: MaterialSource;

  createdAt: string;
  updatedAt: string;
}
