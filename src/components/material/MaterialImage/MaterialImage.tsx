import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "./MaterialImage.module.css";

interface MaterialImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export default function MaterialImage({
  src,
  alt,
  className,
}: MaterialImageProps) {
  const { t } = useTranslation();

  const [failedSource, setFailedSource] = useState<string | undefined>();

  const showImage = Boolean(src) && failedSource !== src;

  return (
    <div className={[styles.frame, className ?? ""].join(" ")}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={styles.image}
          onError={() => setFailedSource(src)}
        />
      ) : (
        <div className={styles.placeholder}>
          <ImageIcon size={32} strokeWidth={1} aria-hidden="true" />

          <span>{t("catalogue.imagePending")}</span>
        </div>
      )}
    </div>
  );
}
