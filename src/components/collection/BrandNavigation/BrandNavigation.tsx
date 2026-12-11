import { useTranslation } from "react-i18next";

import { brands } from "../../../data/brands";

import type { Material } from "../../../types/material";

import type { BrandFilter } from "../../../hooks/useCatalogueBrand";

import styles from "./BrandNavigation.module.css";

interface BrandNavigationProps {
  activeBrand: BrandFilter;

  onChange: (brand: BrandFilter) => void;

  materials: Material[];
}

export default function BrandNavigation({
  activeBrand,
  onChange,
  materials,
}: BrandNavigationProps) {
  const { t } = useTranslation();

  const options = [
    {
      id: "all" as const,
      name: t("catalogue.allBrands"),
      count: materials.length,
    },

    ...brands.map((brand) => ({
      id: brand.id,
      name: brand.name,

      count: materials.filter((material) => material.brandId === brand.id)
        .length,
    })),
  ];

  return (
    <nav className={styles.navigation} aria-label={t("catalogue.selectBrand")}>
      {options.map((option) => (
        <button
          type="button"
          key={option.id}
          aria-pressed={activeBrand === option.id}
          className={[
            styles.item,

            activeBrand === option.id ? styles.active : "",
          ].join(" ")}
          onClick={() => onChange(option.id)}
        >
          <span>{option.name}</span>

          <sup className={styles.count}>{option.count}</sup>
        </button>
      ))}
    </nav>
  );
}
