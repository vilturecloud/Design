import { useEffect } from "react";

import { motion, useReducedMotion } from "framer-motion";

import { useTranslation } from "react-i18next";

import Logo from "../../branding/Logo/Logo";

import styles from "./CinematicIntro.module.css";

interface CinematicIntroProps {
  onComplete: () => void;
}

export default function CinematicIntro({ onComplete }: CinematicIntroProps) {
  const { t } = useTranslation();

  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion) {
      onComplete();
      return;
    }

    const timer = window.setTimeout(() => {
      onComplete();
    }, 2000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [onComplete, shouldReduceMotion]);

  const cinematicEase = [0.22, 1, 0.36, 1] as const;

  return (
    <motion.div
      className={styles.intro}
      initial={{ y: 0 }}
      exit={{
        y: shouldReduceMotion ? 0 : "-100%",
        opacity: shouldReduceMotion ? 0 : 1,
      }}
      transition={{
        duration: shouldReduceMotion ? 0 : 0.8,
        ease: [0.76, 0, 0.24, 1],
      }}
    >
      <motion.span
        className={styles.department}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        {t("brand.department")}
      </motion.span>

      <div className={styles.center}>
        <div className={styles.logoMask}>
          <motion.div
            initial={{
              y: "115%",
              opacity: 0,
            }}
            animate={{
              y: 0,
              opacity: 1,
            }}
            transition={{
              duration: 1.1,
              delay: 0.1,
              ease: cinematicEase,
            }}
          >
            <Logo size="display" />
          </motion.div>
        </div>

        <motion.span
          className={styles.caption}
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.65,
            delay: 0.9,
            ease: cinematicEase,
          }}
        >
          {t("brand.description")}
        </motion.span>
      </div>

      <div className={styles.bottom}>
        <div className={styles.progressTrack} aria-hidden="true">
          <motion.div
            className={styles.progressLine}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{
              duration: 1.8,
              ease: cinematicEase,
            }}
          />
        </div>

        <span className={styles.loadingText}>EST. 2026</span>
      </div>

      <button type="button" className={styles.skip} onClick={onComplete}>
        {t("intro.skip")}
      </button>
    </motion.div>
  );
}
