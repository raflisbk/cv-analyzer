import { useEffect, useRef, type RefObject } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import type { GenieTopic } from "@/lib/pathy/genie-content";
import GenieAnswer from "./genie-answer";
import GenieChoices from "./genie-choices";
import styles from "./genie.module.css";

interface Props {
  innerRef: RefObject<HTMLDivElement | null>;
  topic: GenieTopic | null;
  step: number;
  scored: boolean;
  name: string | null;
  close: () => void;
  choose: (topic: GenieTopic) => void;
  back: () => void;
  advance: () => void;
  go: () => void;
}

export default function GeniePanel(props: Props) {
  const { innerRef, topic, step, scored, name, close } = props;
  const { t } = useT();
  const view = `${topic}:${step}`;
  const seenView = useRef(view);
  useEffect(() => {
    if (seenView.current === view) {
      return;
    }
    seenView.current = view;
    innerRef.current
      ?.querySelector<HTMLElement>("[data-genie-autofocus]")
      ?.focus();
  }, [innerRef, view]);
  return (
    <div
      ref={innerRef}
      className={styles.panel}
      role="dialog"
      aria-label={t("pathy.genie.panel")}
      data-genie-panel
    >
      {topic ? (
        <GenieAnswer
          topic={topic}
          step={step}
          advance={props.advance}
          back={props.back}
          go={props.go}
        />
      ) : (
        <GenieChoices name={name} scored={scored} choose={props.choose} />
      )}
      <button
        className={styles.closeButton}
        type="button"
        aria-label={t("pathy.genie.close")}
        onClick={close}
      >
        ×
      </button>
    </div>
  );
}
