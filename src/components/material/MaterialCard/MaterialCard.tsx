import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ArrowUpRight, Building2, Warehouse } from "lucide-react";

import type { Material } from "../../../types/material";

import { getBrandById } from "../../../data/brands";

import {
  getMaterialStatus,
  getProductImage,
  getAvailableLocations,
} from "../../../utils/materialUtils";

import MaterialImage from "../MaterialImage/MaterialImage";
import MaterialStatus from "../MaterialStatus/MaterialStatus";

import styles from "./MaterialCard.module.css";

interface MaterialCardProps {
  material: Material;
}

export default function MaterialCard({ material }: MaterialCardProps) {
  const { t } = useTranslation();

  const brand = getBrandById(material.brandId);

  const status = getMaterialStatus(material);

  const productImage = getProductImage(material);

  const availableLocations = getAvailableLocations(material);

  const hasUncheckedInventory = material.variants.some(
    (variant) => !variant.inventoryChecked,
  );

  return (
    <article className={styles.card}>
      <Link
        to={`/collection/${material.id}`}
        className={styles.imageLink}
        aria-label={`${t("catalogue.viewMaterial")}: ${material.name}`}
      >
        <MaterialImage src={productImage} alt={material.name} />

        <span className={styles.imageArrow}>
          <ArrowUpRight size={20} strokeWidth={1.5} />
        </span>
      </Link>

      <div className={styles.content}>
        <span className={styles.brand}>{brand?.name ?? material.brandId}</span>

        <Link to={`/collection/${material.id}`} className={styles.nameLink}>
          <h3 className={styles.name}>{material.name}</h3>
        </Link>

        <div className={styles.inventory}>
          <MaterialStatus status={status} />

          <div className={styles.locations}>
            {availableLocations.includes("office") && (
              <span>
                <Building2 size={12} strokeWidth={1.5} />

                {t("catalogue.office")}
              </span>
            )}

            {availableLocations.includes("warehouse") && (
              <span>
                <Warehouse size={12} strokeWidth={1.5} />

                {t("catalogue.warehouse")}
              </span>
            )}
          </div>

          {hasUncheckedInventory && status !== "not-checked" && (
            <span className={styles.inventoryNote}>
              {t("catalogue.partialInventory")}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
