import { useT } from "@/components/i18n/i18n-provider";
import LoadingSkeleton from "@/components/app-shell/loading-skeleton";
import type { WorkspaceFix } from "@/lib/app-workspace/fixes";
import { PaneFrame } from "../sidebar/pane-frame";
import { PaneError } from "../sidebar/pane-error";
import { FixCardList } from "./fix-card-list";
import { FixProgress } from "./fix-progress";

interface Props {
  fixes: WorkspaceFix[];
  appliedCount?: number;
  bonus?: number;
  error?: boolean;
  loading?: boolean;
  retry?: () => void;
  onShow?: (id: string, section: string) => void;
  onApply: (
    fix: WorkspaceFix,
    text: string,
    anchor: HTMLElement,
    answers: Record<string, string>,
  ) => boolean;
}

function fixesSubtitle(
  t: ReturnType<typeof useT>["t"],
  count: number,
  total: number,
) {
  return count
    ? t("appWorkspacePanel.sidebar.fixes.subtitle", { count, total })
    : t("appWorkspacePanel.sidebar.fixes.allDone");
}

function FixesBody({ error, loading, retry, ...list }: Props) {
  const { t } = useT();
  if (error) {
    return (
      <PaneError message={t("appWorkspacePanel.fixes.error")} retry={retry} />
    );
  }
  if (loading) {
    return <LoadingSkeleton label={t("appWorkspacePanel.fixes.loading")} />;
  }
  return <FixCardList {...list} />;
}

export function FixesPane(props: Props) {
  const { t } = useT();
  const done = props.appliedCount ?? 0;
  const total = props.fixes.length + done;
  const settled = !props.error && !props.loading;
  const ready = settled && total > 0;
  return (
    <PaneFrame
      title={t("appWorkspace.tabs.fixes")}
      help="paneFixes"
      subtitle={settled && fixesSubtitle(t, props.fixes.length, total)}
      footer={
        ready && (
          <FixProgress done={done} total={total} bonus={props.bonus ?? 0} />
        )
      }
    >
      <FixesBody {...props} />
    </PaneFrame>
  );
}
