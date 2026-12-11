import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { BRAND } from "../../../config/brand";

import {
  primaryNavigation,
  secondaryNavigation,
} from "../../../config/navigation";

import Logo from "../../branding/Logo/Logo";

import styles from "./Footer.module.css";

export default function Footer() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.identity}>
          <Link to="/" aria-label="JATI.">
            <Logo size="medium" />
          </Link>

          <p>{t("brand.tagline")}</p>

          <span>{t("brand.department")}</span>
        </div>

        <div className={styles.links}>
          <h2>{t("layout.quickLinks")}</h2>

          {primaryNavigation.map((item) => (
            <Link key={item.path} to={item.path}>
              {t(item.label)}
            </Link>
          ))}
        </div>

        <div className={styles.links}>
          <h2>{t("layout.management")}</h2>

          {secondaryNavigation.map((item) => (
            <Link key={item.path} to={item.path}>
              {t(item.label)}
            </Link>
          ))}
        </div>
      </div>

      <div className={styles.wordmark} aria-hidden="true">
        {BRAND.name}
      </div>

      <div className={styles.bottom}>
        <span>
          © {year} {BRAND.name}
        </span>

        <span>{t("brand.internalLibrary")}</span>

        <span>{t("layout.allRightsReserved")}</span>
      </div>
    </footer>
  );
}
