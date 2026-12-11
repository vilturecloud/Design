import type { BrandId } from "../types/brand";

import type { MaterialImage, MaterialImageType } from "../types/material";

interface ImageManifestEntry {
  id: string;
  filename: string;
  type: MaterialImageType;
  alt: string;
  sourceUrl: string;
}

const imageModules = import.meta.glob<string>(
  "/src/assets/images/materials/**/*.{webp,png,jpg,jpeg}",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);

const manifests = import.meta.glob<ImageManifestEntry[]>(
  "/src/assets/images/materials/**/manifest.json",
  {
    eager: true,
    import: "default",
  },
);

export function getLocalMaterialImages(
  brandId: BrandId,
  productSlug: string,
): MaterialImage[] {
  const directory = `/src/assets/images/materials/${brandId}/${productSlug}`;

  const manifestPath = `${directory}/manifest.json`;

  const manifest = manifests[manifestPath] ?? [];

  const images: MaterialImage[] = [];

  for (const entry of manifest) {
    const imagePath = `${directory}/${entry.filename}`;

    const imageUrl = imageModules[imagePath];

    if (!imageUrl) continue;

    images.push({
      id: entry.id,
      url: imageUrl,
      type: entry.type,
      alt: entry.alt,
      sourceUrl: entry.sourceUrl,
    });
  }

  return images;
}
