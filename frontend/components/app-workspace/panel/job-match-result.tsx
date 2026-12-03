import { useT } from "@/components/i18n/i18n-provider";
import { YellowBars } from "@/components/app-ui/yellow-bars";
import type { JobMatchData } from "@/lib/app-api/jobmatch.types";
import { InkSummary } from "../sidebar/ink-summary";
import { JobMatchRequirements } from "./job-match-requirements";

export function JobMatchResult({
  result,
  onAdd,
}: {
  result: JobMatchData;
  onAdd: (skill: string) => boolean;
}) {
  const { t } = useT();
  const ring = t("appWorkspacePanel.match.ring", { score: result.score });
  return (
    <>
      <InkSummary
        score={result.score}
        ringLabel={ring}
        tag={ring}
        lines={[result.summary]}
      >
        <YellowBars
          bars={result.dimensions.map((dimension) => ({
            label: dimension.key,
            value: dimension.score,
          }))}
        />
      </InkSummary>
      <JobMatchRequirements requirements={result.requirements} onAdd={onAdd} />
    </>
  );
}
