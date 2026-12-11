import { useSearchParams } from "react-router-dom";

import type { BrandId } from "../types/brand";

import { brands } from "../data/brands";

export type BrandFilter = "all" | BrandId;

export function useCatalogueBrand() {
  const [searchParams, setSearchParams] = useSearchParams();

  const brandParam = searchParams.get("brand");

  const matchedBrand = brands.find((brand) => brand.id === brandParam);

  const activeBrand: BrandFilter = matchedBrand?.id ?? "all";

  function setActiveBrand(brand: BrandFilter) {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      if (brand === "all") {
        next.delete("brand");
      } else {
        next.set("brand", brand);
      }

      next.delete("page");

      return next;
    });
  }

  return {
    activeBrand,
    setActiveBrand,
  };
}
