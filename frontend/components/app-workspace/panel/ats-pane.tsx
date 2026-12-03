import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { AtsData } from "@/lib/app-api/ats.types";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import { PaneFrame } from "../sidebar/pane-frame";
import { PaneError } from "../sidebar/pane-error";
import { AtsCompat } from "./ats-compat";
import { AtsChecks } from "./ats-checks";
import { AtsIntro } from "./ats-intro";

function AtsBody({
  data,
  error,
  retry,
}: {
  data?: AtsData;
  error?: Error | null;
  retry?: () => void;
}) {
  const { t } = useT();
  if (error) {
    return (
      <PaneError message={t("appWorkspacePanel.ats.error")} retry={retry} />
    );
  }
  if (!data) {
    return <LoadingSkeleton label={t("appWorkspacePanel.ats.loading")} />;
  }
  return (
    <>
      <AtsIntro data={data} />
      <AtsChecks data={data} />
      <AtsCompat data={data} />
    </>
  );
}

export function AtsPane({
  data,
  error,
  retry,
  onExport,
}: {
  data?: AtsData;
  error?: Error | null;
  retry?: () => void;
  onExport: () => void;
}) {
  const { t } = useT();
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.ats")}
      subtitle={t("appWorkspacePanel.sidebar.ats.subtitle")}
      help="ats"
      footer={
        data &&
        !error && (
          <Pill variant="ink" onClick={onExport}>
            {t("appWorkspacePanel.ats.switch")}
          </Pill>
        )
      }
    >
      <AtsBody data={data} error={error} retry={retry} />
    </PaneFrame>
  );
}
