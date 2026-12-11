import type { Brand } from "../types/brand";

export const brands: Brand[] = [
  {
    id: "valentino",
    name: "Valentino Gress",
    shortName: "Valentino",
    website: "https://www.valentinogroup.id/",
    catalogueUrl:
      "https://www.valentinogroup.id/products?brand=Valentino+Gress",
    logo: null,
  },
  {
    id: "roman",
    name: "Roman Granit",
    shortName: "Roman",
    website: "https://roman.co.id/",
    catalogueUrl: "https://roman.co.id/id/products?category=roman-granit",
    logo: null,
  },
  {
    id: "niro",
    name: "Niro Granite",
    shortName: "Niro",
    website: "https://www.nirogranite.co.id/",
    catalogueUrl: "https://www.nirogranite.co.id/download/",
    logo: null,
  },
  {
    id: "platinum",
    name: "Platinum Ceramics",
    shortName: "Platinum",
    website: "https://platinumceramics.com/",
    catalogueUrl: "https://platinumceramics.com/platinum-ceramics",
    logo: null,
  },
  {
    id: "lifestone",
    name: "Life Stone Indonesia",
    shortName: "Life Stone",
    website: "https://www.lifestoneindonesia.co.id/",
    catalogueUrl:
      "https://drive.google.com/drive/folders/1MnjYJAa0MhWlLclUVYjtdZT7i3Q0kTe2?usp=sharing",
    logo: null,
  },
  {
    id: "infiniti",
    name: "Infiniti",
    shortName: "Infiniti",
    website: "",
    catalogueUrl: "",
    logo: null,
  },
];

export function getBrandById(id: Brand["id"]) {
  return brands.find((brand) => brand.id === id);
}
