"use client";

import { useState } from "react";
import { SendHorizontal } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import styles from "../sidebar/chat.module.css";
import pane from "../sidebar/pane.module.css";

export function ChatComposer({
  send,
  busy,
}: {
  send: (value: string) => void;
  busy: boolean;
}) {
  const [input, setInput] = useState("");
  const { t } = useT();
  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault();
        send(input);
        setInput("");
      }}
    >
      <input
        id="cv-chat"
        className={pane.input}
        aria-label={t("appWorkspacePanel.chat.ask")}
        placeholder={t("appWorkspacePanel.chat.ask")}
        value={input}
        onChange={(event) => setInput(event.target.value)}
      />
      <button
        type="submit"
        className={styles.send}
        aria-label={t("appWorkspacePanel.chat.send")}
        disabled={busy}
      >
        <SendHorizontal aria-hidden="true" />
      </button>
    </form>
  );
}
