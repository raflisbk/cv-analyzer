import { useT } from "@/components/i18n/i18n-provider";
import { genieTopicOrder } from "@/lib/pathy/genie-order";
import type { GenieTopic } from "@/lib/pathy/genie-content";
import styles from "./genie.module.css";

export default function GenieChoices({
  name,
  scored,
  choose,
}: {
  name: string | null;
  scored: boolean;
  choose: (topic: GenieTopic) => void;
}) {
  const { t } = useT();
  return (
    <>
      <strong className={styles.title}>
        {name
          ? t("pathy.genie.greetingNamed", { name })
          : t("pathy.genie.greeting")}
      </strong>
      <p className={styles.ask}>{t("pathy.genie.ask")}</p>
      <ul className={styles.choices}>
        {genieTopicOrder(scored).map((topic, index) => (
          <li key={topic}>
            <button
              type="button"
              data-genie-topic={topic}
              data-genie-autofocus={index === 0 ? "" : undefined}
              onClick={() => choose(topic)}
            >
              {t(`pathy.genie.topics.${topic}.label`)}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
