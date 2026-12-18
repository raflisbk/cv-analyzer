"use client";

import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import UploadCvButton from "@/components/app-shell/upload-cv-button";
import { useCvDropzone } from "@/hooks/use-cv-dropzone";
import CvsIcon from "./cvs-icon";
import toolbar from "./cvs-toolbar.module.css";
import styles from "./cvs-empty.module.css";

export default function CvsEmptyDropzone() {
  const { t } = useT();
  const { zone, active, handlers } = useCvDropzone();
  return (
    <div
      ref={zone}
      className={styles.drop}
      data-active={active || undefined}
      {...handlers}
    >
      <Image
        className={styles.cloud}
        src="/landing/3d/cloud-upload.webp"
        alt=""
        width={760}
        height={833}
        sizes="84px"
      />
      <div className={styles.dropText}>
        <b>{t("app.cvs.emptyDropTitle")}</b>
        <span>{t("app.cvs.emptyDropHint")}</span>
      </div>
      <UploadCvButton
        variant="bare"
        className={toolbar.upload}
        icon={<CvsIcon name="up" />}
      />
    </div>
  );
}
