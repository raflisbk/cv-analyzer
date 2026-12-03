import dynamic from "next/dynamic";
import { useT } from "@/components/i18n/i18n-provider";
import { PdfViewerSkeleton } from "./pdf-viewer-skeleton";
import type { SuggestionAnchorRecord } from "@/lib/workspace";
import type { SuggestionCard } from "@/lib/types";

const PdfViewerInner = dynamic(() => import("./pdf-viewer-inner"), {
  ssr: false,
  loading: () => <PdfViewerSkeleton />,
});

export interface PdfViewerData {
  jobId: string;
  source?: string;
  anchors?: SuggestionAnchorRecord[];
  suggestions?: SuggestionCard[];
  panelOpen?: boolean;
  onTogglePanel?: () => void;
}

export function PdfViewer({
  url,
  ...data
}: PdfViewerData & { url: string | null }) {
  const { t } = useT();
  if (!url) {
    return (
      <div className="flex h-full items-center justify-center" role="alert">
        <p className="text-sm text-[var(--app-ink-soft)] text-center max-w-[280px]">
          {t("appWorkspace.state.fileMissing")}
        </p>
      </div>
    );
  }
  return <PdfViewerInner url={url} {...data} />;
}
