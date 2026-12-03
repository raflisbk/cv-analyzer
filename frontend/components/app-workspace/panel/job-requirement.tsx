import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { JobMatchData } from "@/lib/app-api/jobmatch.types";
import { StatusRow } from "../sidebar/status-row";

type Requirement = JobMatchData["requirements"][number];

const tones = { met: "ok", partial: "warn", missing: "bad" } as const;

export function JobRequirement({
  requirement,
  onAdd,
}: {
  requirement: Requirement;
  onAdd: (skill: string) => void;
}) {
  const { t } = useT();
  return (
    <StatusRow
      tone={tones[requirement.status]}
      end={
        requirement.status === "missing" && (
          <Pill size="sm" onClick={() => onAdd(requirement.label)}>
            {t("appWorkspacePanel.match.add")}
          </Pill>
        )
      }
    >
      {requirement.label} · {requirement.weight}
      {requirement.evidence && ` · ${requirement.evidence}`}
    </StatusRow>
  );
}
