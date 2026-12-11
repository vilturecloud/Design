import { useRef } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ArrowUpRight, ArrowDown } from "lucide-react";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";

import heroImage from "../../../assets/images/showroom/hero.jpg";

import styles from "./HeroSection.module.css";

export default function HeroSection() {
  const { t } = useTranslation();

  const heroRef = useRef<HTMLElement>(null);

  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const ease = [0.22, 1, 0.36, 1] as const;

  function scrollToContent() {
    document.getElementById("about-jati")?.scrollIntoView({
      behavior: reduceMotion ? "instant" : "smooth",
    });
  }

  return (
    <section ref={heroRef} className={styles.hero}>
      <motion.div
        className={styles.imageWrapper}
        style={{
          y: reduceMotion ? 0 : imageY,
        }}
      >
        <motion.img
          src={heroImage}
          alt=""
          className={styles.image}
          initial={{
            scale: reduceMotion ? 1 : 1.12,
          }}
          animate={{ scale: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 2.8,
            ease,
          }}
          fetchPriority="high"
        />
      </motion.div>

      <div className={styles.overlay} />

      <motion.div
        className={styles.content}
        style={{
          opacity: reduceMotion ? 1 : contentOpacity,
        }}
      >
        <motion.span
          className={styles.eyebrow}
          initial={{
            opacity: reduceMotion ? 1 : 0,
          }}
          animate={{ opacity: 1 }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
            delay: reduceMotion ? 0 : 0.4,
          }}
        >
          {t("showroom.hero.eyebrow")}
        </motion.span>

        <h1 className={styles.title}>
          <span className={styles.titleMask}>
            <motion.span
              initial={{
                y: reduceMotion ? 0 : "110%",
              }}
              animate={{ y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 1.2,
                delay: reduceMotion ? 0 : 0.2,
                ease,
              }}
            >
              {t("showroom.hero.titleFirst")}
            </motion.span>
          </span>

          <span className={styles.titleMask}>
            <motion.em
              initial={{
                y: reduceMotion ? 0 : "110%",
              }}
              animate={{ y: 0 }}
              transition={{
                duration: reduceMotion ? 0 : 1.2,
                delay: reduceMotion ? 0 : 0.35,
                ease,
              }}
            >
              {t("showroom.hero.titleSecond")}
            </motion.em>
          </span>
        </h1>

        <motion.div
          className={styles.bottomContent}
          initial={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : 20,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.9,
            delay: reduceMotion ? 0 : 0.65,
            ease,
          }}
        >
          <p className={styles.description}>{t("showroom.hero.description")}</p>

          <Link to="/collection" className={styles.cta}>
            {t("showroom.hero.cta")}

            <ArrowUpRight size={18} strokeWidth={1.5} />
          </Link>
        </motion.div>
      </motion.div>

      <div className={styles.bottomBar}>
        <span>JATI. / 001</span>

        <button
          type="button"
          className={styles.scrollButton}
          onClick={scrollToContent}
        >
          {t("showroom.hero.scroll")}

          <ArrowDown size={16} strokeWidth={1.5} />
        </button>
      </div>
    </section>
  );
}
