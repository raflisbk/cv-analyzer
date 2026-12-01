import { useState } from "react";
import type { Editor } from "@tiptap/core";
import { useT } from "@/components/i18n/i18n-provider";
import { normaliseLink } from "@/lib/tiptap/link-url";
import tb from "./toolbar.module.css";

export function LinkBar({
  editor,
  href,
  onClose,
}: {
  editor: Editor;
  href: string;
  onClose: () => void;
}) {
  const { t } = useT();
  const [url, setUrl] = useState(href);
  function apply() {
    const link = normaliseLink(url);
    const chain = editor.chain().focus().extendMarkRange("link");
    (link ? chain.setLink({ href: link }) : chain.unsetLink()).run();
    onClose();
  }
  return (
    <form
      className={tb.row}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <input
        className={tb.field}
        type="url"
        inputMode="url"
        autoFocus
        aria-label={t("appWorkspace.toolbar.linkUrl")}
        placeholder="https://"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
      />
      <button className={tb.action} type="submit">
        {t("appWorkspace.toolbar.linkApply")}
      </button>
      <button
        className={tb.action}
        type="button"
        disabled={!href}
        onClick={() => {
          editor.chain().focus().extendMarkRange("link").unsetLink().run();
          onClose();
        }}
      >
        {t("appWorkspace.toolbar.linkRemove")}
      </button>
      <button className={tb.action} type="button" onClick={onClose}>
        {t("appWorkspace.toolbar.close")}
      </button>
    </form>
  );
}
