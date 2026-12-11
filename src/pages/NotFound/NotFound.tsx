import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "./NotFound.module.css";

export default function NotFound() {
  const { t } = useTranslation();

  return (
    <section className={styles.page}>
      <span className={styles.label}>JATI. / ERROR 404</span>

      <span className={styles.code} aria-hidden="true">
        404.
      </span>

      <h1>{t("notFound.title")}</h1>

      <p>{t("notFound.description")}</p>

      <Link to="/" className={styles.link}>
        {t("layout.backToHome")}

        <ArrowUpRight size={16} />
      </Link>
    </section>
  );
}
