import type { ReportDetail } from "@/lib/app-api/report-detail.types";
import type { ReportSectionId } from "@/lib/app-report/sections";

import type { ReportGrammarHandler } from "@/hooks/use-app-report-grammar";

export type ReportGrammarAction = ReportGrammarHandler;

export interface ReportSectionProps {
  data: ReportDetail;
  jobId: string;
  fixHref: string;
  editorHref: string;
  go: (id: ReportSectionId) => void;
  onExport: () => void;
  onGrammar?: ReportGrammarAction;
}
