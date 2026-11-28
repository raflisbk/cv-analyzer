"use client";

import { useRef } from "react";
import { ArrowUp } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import HelpButton from "@/components/pathy/help-button";
import { useChatComposer } from "@/hooks/use-chat-composer";
import ComposerFileChip from "./composer-file-chip";
import UploadPill from "./upload-pill";
import { useComposerGrow } from "./use-composer-grow";
import chipStyles from "./composer-chip.module.css";
import styles from "./composer.module.css";

interface ChatComposerProps {
  onSend: (text: string) => void;
  busy: boolean;
  placeholder: string;
  onAnalyze?: (file: File, prompt: string) => Promise<boolean>;
}

export default function ChatComposer({
  onSend,
  busy,
  placeholder,
  onAnalyze,
}: ChatComposerProps) {
  const { t } = useT();
  const composer = useChatComposer({ onSend, busy, onAnalyze });
  const { text, staged } = composer;
  const field = useRef<HTMLTextAreaElement>(null);
  useComposerGrow(field, text);
  const { file } = staged;
  return (
    <form
      className={styles.composer}
      data-tour="home-composer"
      data-staged={Boolean(file)}
      onSubmit={composer.submit}
      onDragOver={(event) => event.preventDefault()}
      onDrop={composer.onDrop}
    >
      {file && <ComposerFileChip file={file} onRemove={staged.remove} />}
      {staged.error && (
        <p className={chipStyles.fileError} role="alert">
          {staged.error}
        </p>
      )}
      <textarea
        ref={field}
        rows={1}
        value={text}
        onChange={(event) => composer.setText(event.target.value)}
        onKeyDown={composer.onKeyDown}
        onPaste={composer.onPaste}
        aria-label={placeholder}
        placeholder={placeholder}
      />
      <div className={styles.row}>
        <div className={styles.tools}>
          <UploadPill
            onFile={staged.choose}
            replacing={Boolean(file)}
            disabled={composer.uploading}
          />
          <HelpButton helpKey="home" />
        </div>
        {file ? (
          <button
            className={styles.analyze}
            type="submit"
            disabled={busy || composer.uploading}
          >
            {t("app.chat.analyze")}
          </button>
        ) : (
          <button
            className={styles.send}
            type="submit"
            aria-label={t("app.chat.send")}
            disabled={!text.trim() || busy}
          >
            <ArrowUp size={19} strokeWidth={2.8} aria-hidden="true" />
          </button>
        )}
      </div>
    </form>
  );
}
