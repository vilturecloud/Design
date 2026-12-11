import type {
  Material,
  MaterialStock,
  MaterialVariant,
  MaterialStatus,
  StorageLocation,
} from "../types/material";

export function getAvailableStock(stock: MaterialStock): number {
  return Math.max(0, stock.quantity - stock.borrowed - stock.inTransit);
}

export function getVariantAvailable(variant: MaterialVariant): number {
  return variant.stocks.reduce(
    (total, stock) => total + getAvailableStock(stock),
    0,
  );
}

export function getTotalStock(material: Material): number {
  return material.variants.reduce(
    (total, variant) =>
      total + variant.stocks.reduce((sum, stock) => sum + stock.quantity, 0),
    0,
  );
}

export function getTotalAvailable(material: Material): number {
  return material.variants.reduce(
    (total, variant) => total + getVariantAvailable(variant),
    0,
  );
}

export function getLocationStock(
  material: Material,
  location: StorageLocation,
): number {
  return material.variants.reduce(
    (total, variant) =>
      total +
      variant.stocks
        .filter((stock) => stock.location === location)
        .reduce((sum, stock) => sum + getAvailableStock(stock), 0),
    0,
  );
}

export function getMaterialStatus(material: Material): MaterialStatus {
  const available = getTotalAvailable(material);

  if (available > 1) {
    return "available";
  }

  const allChecked =
    material.variants.length > 0 &&
    material.variants.every((variant) => variant.inventoryChecked);

  if (available === 1 && allChecked) {
    return "low-stock";
  }

  if (available === 1) {
    return "available";
  }

  if (!allChecked) {
    return "not-checked";
  }

  const stocks = material.variants.flatMap((variant) => variant.stocks);

  if (stocks.some((stock) => stock.inTransit > 0)) {
    return "in-transit";
  }

  if (stocks.some((stock) => stock.borrowed > 0)) {
    return "borrowed";
  }

  return "unavailable";
}

export function formatDimensions(material: Material): string {
  const sizes = material.variants
    .map((variant) => {
      if (!variant.dimensions) return null;

      const { width, height, unit } = variant.dimensions;

      return `${width} × ${height} ${unit}`;
    })
    .filter((size): size is string => size !== null);

  return [...new Set(sizes)].join(" / ");
}

export function getMaterialFinishes(material: Material): string[] {
  const finishes = material.variants
    .map((variant) => variant.finish)
    .filter((finish): finish is string => finish !== null);

  return [...new Set(finishes)];
}

export function getProductImage(material: Material): string | undefined {
  return material.images.find((image) => image.type === "product")?.url;
}

export function getPatternImages(material: Material) {
  return material.images.filter((image) => image.type === "pattern");
}

export function getApplicationImages(material: Material) {
  return material.images.filter((image) => image.type === "application");
}

export function getAvailableLocations(material: Material): StorageLocation[] {
  const locations: StorageLocation[] = ["office", "warehouse"];

  return locations.filter(
    (location) => getLocationStock(material, location) > 0,
  );
}
