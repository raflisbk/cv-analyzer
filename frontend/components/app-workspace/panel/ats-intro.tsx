import { useT } from "@/components/i18n/i18n-provider";
import type { AtsData } from "@/lib/app-api/ats.types";
import { InkSummary } from "../sidebar/ink-summary";

export function AtsIntro({ data }: { data: AtsData }) {
  const { t } = useT();
  const compat = data.compat
    .map(({ system, rating }) =>
      t("appWorkspacePanel.sidebar.ats.rating", { system, rating }),
    )
    .join(" · ");
  return (
    <InkSummary
      score={data.score}
      ringLabel={t("appWorkspacePanel.ats.ready", { score: data.score })}
      tag={t(
        data.score >= 70
          ? "appWorkspacePanel.sidebar.ats.ready"
          : "appWorkspacePanel.sidebar.ats.attention",
      )}
      lines={[data.summary, compat].filter(Boolean)}
    />
  );
}
