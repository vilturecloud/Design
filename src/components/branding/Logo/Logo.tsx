import { useTranslation } from "react-i18next";

import { BRAND } from "../../../config/brand";

import styles from "./Logo.module.css";

interface LogoProps {
  size?: "small" | "medium" | "large" | "display";
  showCaption?: boolean;
  className?: string;
}

export default function Logo({
  size = "medium",
  showCaption = false,
  className = "",
}: LogoProps) {
  const { t } = useTranslation();

  return (
    <div className={`${styles.logo} ${styles[size]} ${className}`}>
      <span className={styles.wordmark}>{BRAND.name}</span>

      {showCaption && (
        <span className={styles.caption}>{t("brand.description")}</span>
      )}
    </div>
  );
}
