import type { ReactNode } from "react";
import type { Editor } from "@tiptap/core";
import { useT } from "@/components/i18n/i18n-provider";
import type { ToolbarSnapshot } from "@/hooks/use-app-workspace-editor-toolbar";
import type { ToolDef } from "./tool-defs";
import { ToolButton } from "./tool-button";
import tb from "./toolbar.module.css";

export function ToolGroup({
  editor,
  state,
  tools,
  children,
}: {
  editor: Editor | null;
  state: ToolbarSnapshot | null;
  tools: ToolDef[];
  children?: ReactNode;
}) {
  const { t } = useT();
  return (
    <span className={tb.group}>
      {tools.map((tool) => (
        <ToolButton
          key={tool.id}
          label={t(`appWorkspace.toolbar.${tool.id}`)}
          icon={tool.icon}
          shortcut={tool.shortcut}
          pressed={tool.active ? Boolean(state?.active[tool.id]) : undefined}
          disabled={!editor || !state?.enabled[tool.id]}
          onClick={() => editor && tool.run(editor.chain().focus()).run()}
        />
      ))}
      {children}
    </span>
  );
}
