"use client";

import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { needsNumber } from "@/lib/app-workspace/fixes";
import { USE_APP_MOCKS } from "@/lib/app-api/mode";
import { FixNumberField } from "./fix-number-field";
import { FixCardInputs } from "./fix-card-inputs";
import { FixCardAction } from "./fix-card-action";
import pane from "../sidebar/pane.module.css";
import styles from "../sidebar/fix.module.css";

interface Props {
  id: string;
  fix: WorkspaceFix;
  onApply: (
    text: string,
    anchor: HTMLElement,
    answers: Record<string, string>,
  ) => boolean;
  onShow: (id: string, section: string) => void;
}

export function FixCardBody({ id, fix, onApply, onShow }: Props) {
  const { t } = useT();
  const [value, setValue] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const inputs = fix.needsInput ?? [];
  const requiresNumber =
    USE_APP_MOCKS && !inputs.length && needsNumber(fix.after);
  return (
    <div className={styles.more} id={id}>
      <p>{fix.section}</p>
      {fix.before && (
        <p>
          <s className={pane.strike}>{fix.before}</s>
        </p>
      )}
      {fix.after && <p className={styles.after}>{fix.after}</p>}
      {requiresNumber && <FixNumberField value={value} setValue={setValue} />}
      <FixCardInputs
        inputs={inputs}
        answers={answers}
        setAnswers={setAnswers}
      />
      {error && (
        <p className={pane.alert} role="alert">
          {error}
        </p>
      )}
      <div className={pane.actions}>
        <FixCardAction
          fix={fix}
          inputs={inputs}
          answers={answers}
          value={value}
          requiresNumber={requiresNumber}
          onApply={onApply}
          setError={setError}
          onShow={onShow}
        />
        {fix.after && (
          <Pill size="sm" onClick={() => onShow(fix.id, fix.section)}>
            {t("appWorkspacePanel.sidebar.fixes.show")}
          </Pill>
        )}
      </div>
    </div>
  );
}
