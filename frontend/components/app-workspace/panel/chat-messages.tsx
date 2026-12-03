import Image from "next/image";
import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import type { WorkspaceChatMessage } from "@/lib/app-workspace/chat.types";
import styles from "../sidebar/chat.module.css";
import pane from "../sidebar/pane.module.css";

interface Props {
  messages: WorkspaceChatMessage[];
  onApply: (fixId: string) => void;
  onShow: (anchorId: string) => void;
}

export function ChatMessages({ messages, onApply, onShow }: Props) {
  const { t } = useT();
  if (!messages.length) {
    return (
      <div className={styles.say}>
        <Image
          src="/app/icons/chat.webp"
          alt=""
          width={84}
          height={84}
          unoptimized
        />
        <p className={styles.bubble}>{t("appWorkspacePanel.chat.empty")}</p>
      </div>
    );
  }
  return (
    <>
      {messages.map((message) => (
        <article
          className={styles.msg}
          data-role={message.role}
          key={message.id}
        >
          <p>{message.text || t("appWorkspacePanel.chat.thinking")}</p>
          {message.actions?.length ? (
            <div className={pane.actions}>
              {message.actions.map((action, index) => (
                <Pill
                  key={index}
                  variant={action.type === "apply_fix" ? "ink" : "white"}
                  size="sm"
                  onClick={() =>
                    action.type === "apply_fix" && action.fixId
                      ? onApply(action.fixId)
                      : action.anchorId
                        ? onShow(action.anchorId)
                        : undefined
                  }
                >
                  {action.type === "apply_fix"
                    ? t("appWorkspacePanel.chat.applyDocument")
                    : t("appWorkspacePanel.chat.showEditor")}
                </Pill>
              ))}
            </div>
          ) : null}
        </article>
      ))}
    </>
  );
}
