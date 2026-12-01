import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useT } from "@/components/i18n/i18n-provider";
import bar from "./bar/workspace-bar.module.css";

export function WorkspaceBack() {
  const { t } = useT();
  return (
    <Link
      href="/app/cvs"
      className={`${bar.flat} ${bar.round}`}
      aria-label={t("appWorkspace.back")}
    >
      <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
    </Link>
  );
}
