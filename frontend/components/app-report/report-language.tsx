import { useAppReportGrammar } from "@/hooks/use-app-report-grammar";
import type { ReportSectionProps } from "./report-section-props";
import { LanguageCountsCard } from "./language-counts-card";
import { LanguageNotesCard } from "./language-notes-card";

export function ReportLanguage({
  data,
  jobId,
  editorHref,
  onGrammar,
}: ReportSectionProps) {
  const { grammar, canAcceptHere, resolve } = useAppReportGrammar(
    jobId,
    onGrammar,
  );
  return (
    <>
      <LanguageCountsCard counts={data.grammar} stats={grammar?.stats} />
      <LanguageNotesCard
        notes={grammar?.notes ?? data.grammar.notes}
        acceptHref={canAcceptHere ? undefined : `${editorHref}&tab=grammar`}
        resolve={resolve}
      />
    </>
  );
}
