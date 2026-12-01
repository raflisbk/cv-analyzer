"use client";

import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { Baseline, Highlighter, Link, Search } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppWorkspaceEditorToolbar } from "@/hooks/use-app-workspace-editor-toolbar";
import {
  ALIGN_TOOLS,
  FORMAT_TOOLS,
  HISTORY_TOOLS,
  INSERT_TOOLS,
  LIST_TOOLS,
} from "./toolbar/tool-defs";
import { ToolGroup } from "./toolbar/tool-group";
import { ToolButton } from "./toolbar/tool-button";
import { BlockControls } from "./toolbar/block-controls";
import { ColorControl } from "./toolbar/color-control";
import { ToolbarEnd } from "./toolbar/toolbar-end";
import { FindBar } from "./toolbar/find-bar";
import { LinkBar } from "./toolbar/link-bar";
import tb from "./toolbar/toolbar.module.css";

const ALL_TOOLS = [
  ...HISTORY_TOOLS,
  ...FORMAT_TOOLS,
  ...ALIGN_TOOLS,
  ...LIST_TOOLS,
  ...INSERT_TOOLS,
];

type ToolbarBar = "find" | "link" | null;

interface Props {
  editor: Editor | null;
  zoom: number;
  setZoom: (zoom: number) => void;
  panelOpen: boolean;
  togglePanel: () => void;
}

export function EditorToolbar({ editor, ...end }: Props) {
  const { t } = useT();
  const state = useAppWorkspaceEditorToolbar(editor, ALL_TOOLS);
  const [bar, setBar] = useState<ToolbarBar>(null);
  const toggle = (next: ToolbarBar) => setBar(bar === next ? null : next);
  const label = (key: string) => t(`appWorkspace.toolbar.${key}`);
  return (
    <>
      <div className={tb.toolbar} role="toolbar" aria-label={label("label")}>
        <ToolGroup editor={editor} state={state} tools={HISTORY_TOOLS} />
        <BlockControls editor={editor} state={state} />
        <ToolGroup editor={editor} state={state} tools={FORMAT_TOOLS}>
          <ColorControl
            label={label("color")}
            icon={Baseline}
            value={state?.color ?? ""}
            fallback="#f42902"
            disabled={!editor}
            onChange={(c) => editor?.chain().focus().setColor(c).run()}
          />
          <ColorControl
            label={label("highlight")}
            icon={Highlighter}
            value={state?.highlight ?? ""}
            fallback="#f2ff00"
            disabled={!editor}
            onChange={(c) =>
              editor?.chain().focus().setHighlight({ color: c }).run()
            }
          />
        </ToolGroup>
        <ToolGroup editor={editor} state={state} tools={ALIGN_TOOLS} />
        <ToolGroup editor={editor} state={state} tools={LIST_TOOLS} />
        <ToolGroup editor={editor} state={state} tools={INSERT_TOOLS}>
          <ToolButton
            label={label("link")}
            icon={Link}
            pressed={bar === "link" || Boolean(state?.link)}
            disabled={!editor}
            onClick={() => toggle("link")}
          />
          <ToolButton
            label={label("find")}
            icon={Search}
            pressed={bar === "find"}
            disabled={!editor}
            onClick={() => toggle("find")}
          />
        </ToolGroup>
        <ToolbarEnd words={state?.words ?? 0} {...end} />
      </div>
      {editor && bar === "find" && (
        <FindBar editor={editor} onClose={() => setBar(null)} />
      )}
      {editor && bar === "link" && (
        <LinkBar
          editor={editor}
          href={state?.link ?? ""}
          onClose={() => setBar(null)}
        />
      )}
    </>
  );
}
