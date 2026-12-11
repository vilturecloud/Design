import { useTranslation } from "react-i18next";

import Reveal from "../../animation/Reveal/Reveal";

import aboutImage from "../../../assets/images/showroom/about.jpg";

import styles from "./AboutSection.module.css";

export default function AboutSection() {
  const { t } = useTranslation();

  return (
    <section id="about-jati" className={styles.section}>
      <div className={styles.container}>
        <Reveal className={styles.content}>
          <span className="label-uppercase text-muted">
            {t("showroom.about.label")}
          </span>

          <h2 className={styles.title}>
            {t("showroom.about.titleFirst")}

            <br />

            <em>{t("showroom.about.titleSecond")}</em>
          </h2>

          <p className={styles.description}>
            {t("showroom.about.description")}
          </p>

          <span className={styles.tagline}>{t("showroom.about.tagline")}</span>
        </Reveal>

        <Reveal className={styles.imageContainer} delay={0.15}>
          <img src={aboutImage} alt="" loading="lazy" />

          <span className={styles.imageLabel}>JATI. / MATERIAL STUDIES</span>
        </Reveal>
      </div>
    </section>
  );
}
