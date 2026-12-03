"use client";

import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import { useAppJobMatch } from "@/hooks/use-app-job-match";
import { PaneFrame } from "../sidebar/pane-frame";
import { JobMatchResult } from "./job-match-result";
import { JobMatchForm } from "./job-match-form";
import { JobMatchActions } from "./job-match-actions";
import pane from "../sidebar/pane.module.css";

export function JobMatchPane({
  jobId,
  onAdd,
  openFixes,
}: {
  jobId: string;
  onAdd: (skill: string) => boolean;
  openFixes: () => void;
}) {
  const { t } = useT();
  const { description, setDescription, result, error, runMatch } =
    useAppJobMatch(jobId);
  const run = (
    <Pill
      variant={result ? "white" : "ink"}
      size={result ? "sm" : "md"}
      onClick={() => void runMatch()}
    >
      {t("appWorkspacePanel.match.run")}
    </Pill>
  );
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.match")}
      subtitle={result?.headline ?? t("appWorkspacePanel.match.heading")}
      help="match"
      footer={result ? <JobMatchActions openFixes={openFixes} /> : run}
    >
      {result && <JobMatchResult result={result} onAdd={onAdd} />}
      {!result && (
        <p className={pane.muted}>{t("appWorkspacePanel.match.hint")}</p>
      )}
      <JobMatchForm description={description} setDescription={setDescription} />
      {error && (
        <p className={pane.alert} role="alert">
          {error}
        </p>
      )}
      {result && <div className={pane.actions}>{run}</div>}
    </PaneFrame>
  );
}
