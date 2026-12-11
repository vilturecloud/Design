import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { useTranslation } from "react-i18next";

import Reveal from "../../animation/Reveal/Reveal";

import styles from "./FeaturedSection.module.css";

const categories = [
  {
    id: "marble",
    number: "01",
  },
  {
    id: "stone",
    number: "02",
  },
  {
    id: "concrete",
    number: "03",
  },
] as const;

export default function FeaturedSection() {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <div className={styles.header}>
            <div>
              <span className="label-uppercase text-muted">
                {t("showroom.featured.label")}
              </span>

              <h2 className={styles.title}>{t("showroom.featured.title")}</h2>
            </div>

            <p className={styles.description}>
              {t("showroom.featured.description")}
            </p>
          </div>
        </Reveal>

        <div className={styles.grid}>
          {categories.map((category, index) => (
            <Reveal key={category.id} delay={index * 0.1}>
              <Link
                to={`/collection?category=${category.id}`}
                className={styles.card}
              >
                <div className={styles.imageFrame}>
                  <div
                    className={[styles.texture, styles[category.id]].join(" ")}
                  />

                  <span className={styles.number}>{category.number}</span>
                </div>

                <div className={styles.cardContent}>
                  <div>
                    <h3>{t(`showroom.featured.${category.id}`)}</h3>

                    <span>{t("showroom.featured.browse")}</span>
                  </div>

                  <ArrowUpRight size={24} strokeWidth={1.2} />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
