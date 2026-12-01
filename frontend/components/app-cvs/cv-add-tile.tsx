"use client";

import UploadCvButton from "@/components/app-shell/upload-cv-button";
import CvsIcon from "./cvs-icon";
import styles from "./cv-card.module.css";

export default function CvAddTile() {
  return (
    <UploadCvButton
      variant="bare"
      className={styles.add}
      icon={
        <span className={styles.plus}>
          <CvsIcon name="plus" />
        </span>
      }
    />
  );
}
