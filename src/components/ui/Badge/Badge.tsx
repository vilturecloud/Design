import { useTranslation } from "react-i18next";

import styles from "./Badge.module.css";

export type BadgeStatus =
  | "available"
  | "low-stock"
  | "borrowed"
  | "in-transit"
  | "unavailable";

interface BadgeProps {
  status: BadgeStatus;
  label?: string;
}

export default function Badge({ status, label }: BadgeProps) {
  const { t } = useTranslation();

  return (
    <span className={`${styles.badge} ${styles[status]}`}>
      <span className={styles.dot} aria-hidden="true" />

      {label ?? t(`status.${status}`)}
    </span>
  );
}
