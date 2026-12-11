import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { Building2, Warehouse, ArrowUpRight } from "lucide-react";

import Reveal from "../../animation/Reveal/Reveal";

import styles from "./LocationSection.module.css";

const locations = [
  {
    id: "office",
    number: "01",
    icon: Building2,
    title: "inventory.office",
    description: "showroom.storage.officeDescription",
  },
  {
    id: "warehouse",
    number: "02",
    icon: Warehouse,
    title: "inventory.warehouse",
    description: "showroom.storage.warehouseDescription",
  },
] as const;

export default function LocationSection() {
  const { t } = useTranslation();

  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <Reveal>
          <span className="label-uppercase">{t("showroom.storage.label")}</span>

          <h2 className={styles.title}>{t("showroom.storage.title")}</h2>

          <p className={styles.description}>
            {t("showroom.storage.description")}
          </p>
        </Reveal>

        <div className={styles.grid}>
          {locations.map((location, index) => {
            const Icon = location.icon;

            return (
              <Reveal key={location.id} delay={index * 0.15}>
                <Link
                  to={`/locations?location=${location.id}`}
                  className={styles.card}
                >
                  <div className={styles.top}>
                    <span>{location.number}</span>

                    <Icon size={48} strokeWidth={1} />
                  </div>

                  <div>
                    <h3>{t(location.title)}</h3>

                    <p>{t(location.description)}</p>
                  </div>

                  <div className={styles.bottom}>
                    <span>{t("showroom.storage.explore")}</span>

                    <ArrowUpRight size={20} strokeWidth={1.5} />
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
