"use client";

import { useT } from "@/components/i18n/i18n-provider";

export function WorkspaceLoadingLabel({ home = false }: { home?: boolean }) {
  const { t } = useT();
  const key = home ? "loadingHome" : "loading";
  return <>{t(`appWorkspace.state.${key}`)}…</>;
}
