import type { Editor } from "@tiptap/core";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppWorkspaceEditorFind } from "@/hooks/use-app-workspace-editor-find";
import tb from "./toolbar.module.css";

export function FindBar({
  editor,
  onClose,
}: {
  editor: Editor;
  onClose: () => void;
}) {
  const { t } = useT();
  const find = useAppWorkspaceEditorFind(editor);
  const status = find.count
    ? t("appWorkspace.toolbar.matches", {
        current: find.current + 1 || "–",
        total: find.count,
      })
    : t("appWorkspace.toolbar.noMatches");
  return (
    <div
      className={tb.row}
      role="search"
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <input
        className={tb.field}
        type="search"
        autoFocus
        aria-label={t("appWorkspace.toolbar.findQuery")}
        placeholder={t("appWorkspace.toolbar.findQuery")}
        value={find.query}
        onChange={(event) => find.setQuery(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && find.findNext()}
      />
      {find.query && (
        <span className={tb.count} aria-live="polite">
          {status}
        </span>
      )}
      <button
        className={tb.action}
        type="button"
        disabled={!find.count}
        onClick={find.findNext}
      >
        {t("appWorkspace.toolbar.findNext")}
      </button>
      <input
        className={tb.field}
        aria-label={t("appWorkspace.toolbar.replaceWith")}
        placeholder={t("appWorkspace.toolbar.replaceWith")}
        value={find.replacement}
        onChange={(event) => find.setReplacement(event.target.value)}
      />
      <button
        className={tb.action}
        type="button"
        disabled={!find.count}
        onClick={find.replace}
      >
        {t("appWorkspace.toolbar.replace")}
      </button>
      <button
        className={tb.action}
        type="button"
        disabled={!find.count}
        onClick={find.replaceAll}
      >
        {t("appWorkspace.toolbar.replaceAll")}
      </button>
      <button className={tb.action} type="button" onClick={onClose}>
        {t("appWorkspace.toolbar.close")}
      </button>
    </div>
  );
}
