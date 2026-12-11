import { useTranslation } from "react-i18next";

import type { MaterialStatus as Status } from "../../../types/material";

import styles from "./MaterialStatus.module.css";

interface MaterialStatusProps {
  status: Status;
}

export default function MaterialStatus({ status }: MaterialStatusProps) {
  const { t } = useTranslation();

  return (
    <span className={[styles.status, styles[status]].join(" ")}>
      <span className={styles.dot} aria-hidden="true" />

      {t(`status.${status}`)}
    </span>
  );
}
