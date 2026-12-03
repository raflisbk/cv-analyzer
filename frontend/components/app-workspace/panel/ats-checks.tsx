import { useT } from "@/components/i18n/i18n-provider";
import type { AtsData } from "@/lib/app-api/ats.types";
import { StatusRow } from "../sidebar/status-row";
import { AtsCheckGroups } from "./ats-check-groups";

export function AtsChecks({ data }: { data: AtsData }) {
  const { t } = useT();
  return (
    <>
      <AtsCheckGroups checks={data.checks} />
      <StatusRow tone={data.hiddenText.found ? "bad" : "ok"}>
        {data.hiddenText.found
          ? t("appWorkspacePanel.ats.hidden", {
              items: data.hiddenText.items.join(", "),
            })
          : t("appWorkspacePanel.ats.noHidden")}
      </StatusRow>
    </>
  );
}
