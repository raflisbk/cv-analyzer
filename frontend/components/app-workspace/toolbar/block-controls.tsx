import type { Editor } from "@tiptap/core";
import { Minus, Plus } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import type { ToolbarSnapshot } from "@/hooks/use-app-workspace-editor-toolbar";
import { FONT_FAMILIES, stepFontSize } from "@/lib/tiptap/font-steps";
import type { BlockStyle } from "@/lib/tiptap/toolbar-state";
import { ToolButton } from "./tool-button";
import tb from "./toolbar.module.css";

const BLOCKS: BlockStyle[] = ["p", "h1", "h2", "h3"];
const BLOCK_LABELS = ["normal", "heading1", "heading2", "heading3"];

function setBlock(editor: Editor, block: BlockStyle) {
  const chain = editor.chain().focus();
  if (block === "p") {
    chain.setParagraph().run();
    return;
  }
  chain.setHeading({ level: Number(block.slice(1)) as 1 | 2 | 3 }).run();
}

function setFamily(editor: Editor, family: string) {
  const chain = editor.chain().focus();
  (family ? chain.setFontFamily(family) : chain.unsetFontFamily()).run();
}

export function BlockControls({
  editor,
  state,
}: {
  editor: Editor | null;
  state: ToolbarSnapshot | null;
}) {
  const { t } = useT();
  const size = state?.fontSize ?? 15;
  const resize = (direction: 1 | -1) =>
    editor
      ?.chain()
      .focus()
      .setFontSize(`${stepFontSize(size, direction)}px`)
      .run();
  return (
    <span className={tb.group}>
      <select
        className={tb.select}
        aria-label={t("appWorkspace.toolbar.paragraph")}
        value={state?.block ?? "p"}
        disabled={!editor}
        onChange={(event) =>
          editor && setBlock(editor, event.target.value as BlockStyle)
        }
      >
        {BLOCKS.map((block, index) => (
          <option key={block} value={block}>
            {t(`appWorkspace.toolbar.${BLOCK_LABELS[index]}`)}
          </option>
        ))}
      </select>
      <select
        className={tb.select}
        aria-label={t("appWorkspace.toolbar.font")}
        value={state?.fontFamily ?? ""}
        disabled={!editor}
        onChange={(event) => editor && setFamily(editor, event.target.value)}
      >
        {FONT_FAMILIES.map((family) => (
          <option key={family.label} value={family.value}>
            {family.label}
          </option>
        ))}
      </select>
      <ToolButton
        label={t("appWorkspace.toolbar.smaller")}
        icon={Minus}
        disabled={!editor || stepFontSize(size, -1) === size}
        onClick={() => resize(-1)}
      />
      <span className={tb.size} aria-label={t("appWorkspace.toolbar.size")}>
        {size}
      </span>
      <ToolButton
        label={t("appWorkspace.toolbar.larger")}
        icon={Plus}
        disabled={!editor || stepFontSize(size, 1) === size}
        onClick={() => resize(1)}
      />
    </span>
  );
}
