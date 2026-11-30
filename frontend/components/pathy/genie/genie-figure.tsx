import type { Ref } from "react";
import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { pathyPoseSrc, type PathyPose } from "@/lib/pathy/pose";
import styles from "./genie.module.css";

export default function GenieFigure({
  innerRef,
  pose,
  close,
}: {
  innerRef: Ref<HTMLButtonElement>;
  pose: PathyPose;
  close: () => void;
}) {
  const { t } = useT();
  return (
    <button
      ref={innerRef}
      className={styles.figure}
      type="button"
      aria-label={t("pathy.genie.figure")}
      data-genie-figure
      onClick={close}
    >
      <Image
        key={pose}
        className={styles.pose}
        src={pathyPoseSrc(pose)}
        alt=""
        width={112}
        height={112}
        unoptimized
        data-pose={pose}
      />
    </button>
  );
}
