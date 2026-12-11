import { Layers, ArrowUpRight } from "lucide-react";

import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import styles from "./PlaceholderPage.module.css";

interface PlaceholderPageProps {
  titleKey: string;
}

export default function PlaceholderPage({ titleKey }: PlaceholderPageProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.page}>
      <span className={styles.eyebrow}>{t("placeholder.eyebrow")}</span>

      <h1 className="swiss-heading">{t(titleKey)}.</h1>

      <div className={styles.emptyState}>
        <Layers size={40} strokeWidth={1} />

        <h2>{t("placeholder.title")}</h2>

        <p>{t("placeholder.description")}</p>

        <Link to="/" className={styles.link}>
          {t("layout.backToHome")}

          <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
