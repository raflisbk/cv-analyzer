import { useT } from "@/components/i18n/i18n-provider";
import type { VersionDiffResult } from "@/lib/app-api/history.types";
import pane from "../sidebar/pane.module.css";

export function HistoryDiff({ diff }: { diff: VersionDiffResult | null }) {
  const { t } = useT();
  if (!diff) {
    return null;
  }
  const changes = Array.isArray(diff) ? diff : [diff];
  return (
    <section className={pane.box}>
      <h3>{t("appWorkspacePanel.history.diffTitle")}</h3>
      {changes.map((change, index) => (
        <p key={index}>
          <s className={pane.strike}>{change.before}</s>
          <br />
          <strong>{change.after}</strong>
        </p>
      ))}
    </section>
  );
}
