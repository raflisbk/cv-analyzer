import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import type { AskPathyStep } from "@/hooks/use-ask-pathy-inline-edit";
import styles from "./ask-pathy.module.css";

const POSES: Record<AskPathyStep, string> = {
  prompt: "think",
  tooLong: "think",
  writing: "think",
  result: "idea",
  done: "cheer",
};

const STATUS: Record<AskPathyStep, string> = {
  prompt: "ready",
  tooLong: "ready",
  writing: "busy",
  result: "idea",
  done: "finished",
};

export function AskPathyHeader({ step }: { step: AskPathyStep }) {
  const { t } = useT();
  const pose = POSES[step];
  return (
    <div className={styles.who}>
      <span className={styles.avatar}>
        <Image
          key={pose}
          className={styles.pose}
          src={`/pathy/${pose}.webp`}
          alt=""
          width={32}
          height={36}
          data-pose={pose}
        />
      </span>
      <div>
        <b>{t("appWorkspace.inline.name")}</b>
        <span>{t(`appWorkspace.inline.${STATUS[step]}`)}</span>
      </div>
    </div>
  );
}
