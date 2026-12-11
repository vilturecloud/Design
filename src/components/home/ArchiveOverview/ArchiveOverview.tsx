import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Layers, Package, FolderOpen, Heart, ArrowUpRight } from "lucide-react";

import Reveal from "../../animation/Reveal/Reveal";

import styles from "./ArchiveOverview.module.css";

const directories = [
  {
    id: "collection",
    path: "/collection",
    icon: Layers,
  },
  {
    id: "inventory",
    path: "/inventory",
    icon: Package,
  },
  {
    id: "projects",
    path: "/projects",
    icon: FolderOpen,
  },
  {
    id: "favorites",
    path: "/favorites",
    icon: Heart,
  },
] as const;

export default function ArchiveOverview() {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <span className="label-uppercase text-muted">
            {t("showroom.archive.label")}
          </span>

          <h2 className={styles.title}>{t("showroom.archive.title")}</h2>
        </Reveal>

        <div className={styles.grid}>
          {directories.map((item, index) => {
            const Icon = item.icon;

            return (
              <Reveal key={item.id} delay={index * 0.08}>
                <Link to={item.path} className={styles.card}>
                  <div className={styles.top}>
                    <Icon size={30} strokeWidth={1.2} />

                    <ArrowUpRight
                      size={22}
                      strokeWidth={1.2}
                      className={styles.arrow}
                    />
                  </div>

                  <div>
                    <h3>{t(`navigation.${item.id}`)}</h3>

                    <p>{t(`showroom.archive.${item.id}`)}</p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
