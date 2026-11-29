import { useT } from "@/components/i18n/i18n-provider";
import {
  GENIE_CONTENT,
  genieStepKey,
  type GenieTopic,
} from "@/lib/pathy/genie-content";
import styles from "./genie.module.css";

export default function GenieAnswer({
  topic,
  step,
  advance,
  back,
  go,
}: {
  topic: GenieTopic;
  step: number;
  advance: () => void;
  back: () => void;
  go: () => void;
}) {
  const { t } = useT();
  const spec = GENIE_CONTENT[topic];
  const last = step >= spec.poses.length - 1;
  return (
    <>
      <strong className={styles.title}>
        {t(`pathy.genie.topics.${topic}.label`)}
      </strong>
      <p className={styles.stepCount}>
        {t("pathy.genie.stepOf", {
          index: step + 1,
          total: spec.poses.length,
        })}
      </p>
      <p className={styles.step} role="status">
        {t(genieStepKey(topic, step))}
      </p>
      <div className={styles.actions}>
        {!last && (
          <button type="button" data-genie-autofocus="" onClick={advance}>
            {t("pathy.genie.next")}
          </button>
        )}
        {spec.route && (
          <button
            type="button"
            data-genie-autofocus={last ? "" : undefined}
            data-genie-go
            onClick={go}
          >
            {t("pathy.genie.go")}
          </button>
        )}
        <button type="button" data-genie-back onClick={back}>
          {t("pathy.genie.back")}
        </button>
      </div>
    </>
  );
}
