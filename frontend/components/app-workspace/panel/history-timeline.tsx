import { useT } from "@/components/i18n/i18n-provider";
import type { VersionData } from "@/lib/app-api/history.types";
import { HistoryVersionCard } from "./history-version-card";
import pane from "../sidebar/pane.module.css";

export function HistoryTimeline({
  versions,
  onCompare,
  onRestore,
}: {
  versions: VersionData[];
  onCompare: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const { t } = useT();
  return (
    <>
      <section className={pane.box}>
        <div className={pane.boxHead}>
          <h3>{t("appWorkspacePanel.history.autosave")}</h3>
          <span className={pane.muted}>
            {t("appWorkspacePanel.history.autosaveBody")}
          </span>
        </div>
      </section>
      {versions.length ? (
        versions.map((version) => (
          <HistoryVersionCard
            key={version.id}
            version={version}
            onCompare={() => onCompare(version.id)}
            onRestore={() => onRestore(version.id)}
          />
        ))
      ) : (
        <p className={pane.box}>{t("appWorkspacePanel.history.none")}</p>
      )}
    </>
  );
}
