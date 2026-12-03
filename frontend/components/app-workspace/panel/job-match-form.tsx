import { useT } from "@/components/i18n/i18n-provider";
import pane from "../sidebar/pane.module.css";

export function JobMatchForm({
  description,
  setDescription,
}: {
  description: string;
  setDescription: (value: string) => void;
}) {
  const { t } = useT();
  return (
    <label className={pane.label} htmlFor="job-description">
      {t("appWorkspacePanel.match.description")}
      <textarea
        id="job-description"
        className={pane.input}
        rows={10}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />
    </label>
  );
}
