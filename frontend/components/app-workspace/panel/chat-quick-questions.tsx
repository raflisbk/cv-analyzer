import { useT } from "@/components/i18n/i18n-provider";
import { Pill } from "@/components/app-ui/pill";
import styles from "../sidebar/chat.module.css";

const questions = ["quickFirst", "quickRewrite", "quickKeywords"];
export function ChatQuickQuestions({
  send,
}: {
  send: (value: string) => void;
}) {
  const { t } = useT();
  return (
    <div className={styles.chips}>
      {questions.map((key) => {
        const question = t(`appWorkspacePanel.chat.${key}`);
        return (
          <Pill key={key} size="sm" onClick={() => send(question)}>
            {question}
          </Pill>
        );
      })}
    </div>
  );
}
