import type { RefObject } from "react";
import { EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "./workspace-styles";

function suggestionTarget(target: EventTarget): HTMLElement | null {
  if (!window.getSelection()?.isCollapsed) {
    return null;
  }
  return (target as HTMLElement).closest<HTMLElement>("[data-fix-id]");
}

export function EditorFrame({
  frame,
  editor,
  zoom,
  onSelection,
  onHighlight,
}: {
  frame: RefObject<HTMLDivElement | null>;
  editor: Editor | null;
  zoom: number;
  onSelection: () => void;
  onHighlight: (target: HTMLElement) => void;
}) {
  const { t } = useT();
  return (
    <div ref={frame} className={styles.desk} onMouseUp={onSelection}>
      <div
        className={`${styles.paper} ${styles.editor}`}
        style={{ zoom: zoom / 100 }}
        onClick={(event) => {
          const target = suggestionTarget(event.target);
          if (target) {
            onHighlight(target);
          }
        }}
      >
        <EditorContent editor={editor} aria-label={t("appWorkspace.editor")} />
      </div>
    </div>
  );
}
