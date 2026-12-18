"use client";

import { useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useChatAutoscroll } from "./use-chat-autoscroll";
import { useComposerPadding } from "./use-composer-padding";
import styles from "./chat.module.css";

const ArtifactPanel = dynamic(() => import("./artifact-panel"), {
  ssr: false,
});

interface ChatLayoutProps {
  children: ReactNode;
  bottom: ReactNode;
  empty?: boolean;
  scrollSignature: string;
  panel?: { jobId: string; open: boolean; close: () => void };
}

export default function ChatLayout({
  children,
  bottom,
  empty = false,
  scrollSignature,
  panel,
}: ChatLayoutProps) {
  const panelOpen = Boolean(panel?.open);
  const content = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLDivElement>(null);
  const scroll = useChatAutoscroll(
    scrollSignature,
    !empty,
    panelOpen,
    content,
    column,
  );
  const padding = useComposerPadding(composer);
  return (
    <div className={styles.page} data-panel={panelOpen} data-empty={empty}>
      <div className={styles.left} ref={column}>
        <div className={styles.bottom} ref={composer}>
          <div className={styles.bottomInner}>{bottom}</div>
        </div>
        <div
          className={styles.scroll}
          ref={scroll}
          style={empty ? undefined : { paddingBottom: padding }}
        >
          <div className={styles.content} ref={content}>
            {children}
          </div>
        </div>
      </div>
      {panel && (
        <ArtifactPanel
          jobId={panel.jobId}
          open={panelOpen}
          close={panel.close}
        />
      )}
    </div>
  );
}
