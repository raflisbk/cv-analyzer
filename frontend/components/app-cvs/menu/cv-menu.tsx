"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useT } from "@/components/i18n/i18n-provider";
import { useAppShellUploadButton } from "@/hooks/use-app-shell-upload-button";
import { useCvDownloads } from "@/hooks/use-cv-downloads";
import { useCvMenu } from "@/hooks/use-cv-menu";
import type { CvSummary } from "@/lib/app-api/cvs.types";
import { paperBand } from "@/lib/app-cvs/band";
import type { CvDownloadKind } from "@/lib/app-cvs/downloads";
import {
  menuActions,
  menuRoute,
  type CvMenuAction,
} from "@/lib/app-cvs/menu-actions";
import CvDeleteDialog from "./cv-delete-dialog";
import CvMenuIcon from "./cv-menu-icon";
import CvMenuPopover from "./cv-menu-popover";
import CvRenameDialog from "./cv-rename-dialog";
import styles from "./cv-menu.module.css";

const DOWNLOADS: Partial<Record<CvMenuAction, CvDownloadKind>> = {
  downloadOriginal: "original",
  downloadOptimised: "optimised",
  downloadReport: "report",
};

export default function CvMenu({
  cv,
  corner = false,
}: {
  cv: CvSummary;
  corner?: boolean;
}) {
  const { t } = useT();
  const router = useRouter();
  const menu = useCvMenu();
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
  const downloads = useCvDownloads(cv.jobId, cv.fileName);
  const upload = useAppShellUploadButton(undefined, cv.jobId);
  const pendingKind = downloads.pending;
  const pendingAction =
    (Object.keys(DOWNLOADS) as CvMenuAction[]).find(
      (action) => DOWNLOADS[action] === pendingKind,
    ) ?? null;

  const closeDialog = () => {
    setDialog(null);
    menu.kebab.current?.focus();
  };
  const select = async (action: CvMenuAction) => {
    const kind = DOWNLOADS[action];
    if (kind) {
      if (await downloads.start(kind)) {
        menu.close();
      }
      return;
    }
    const route = menuRoute(action, cv.jobId);
    menu.close(false);
    if (route) {
      router.push(route);
    } else if (action === "newVersion") {
      upload.input.current?.click();
    } else {
      setDialog(action === "rename" ? "rename" : "delete");
    }
  };

  return (
    <>
      <button
        ref={menu.kebab}
        type="button"
        className={`${styles.kebab} ${corner ? styles.corner : ""}`}
        aria-haspopup="menu"
        aria-expanded={menu.open}
        aria-label={t("app.cvs.menuFor", { file: cv.fileName })}
        onClick={() => menu.setOpen(!menu.open)}
        onKeyDown={menu.onKebabKeyDown}
      >
        <CvMenuIcon name="dots" />
      </button>
      <input
        ref={upload.input}
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        hidden
        aria-label={t("app.upload.choose")}
        onChange={upload.onChange}
      />
      {menu.open && (
        <CvMenuPopover
          menu={menu.menu}
          anchor={menu.kebab.current}
          fileName={cv.fileName}
          actions={menuActions(paperBand(cv))}
          pendingAction={pendingAction}
          onKeyDown={menu.onMenuKeyDown}
          onSelect={select}
        />
      )}
      {dialog === "rename" && <CvRenameDialog cv={cv} onClose={closeDialog} />}
      {dialog === "delete" && <CvDeleteDialog cv={cv} onClose={closeDialog} />}
    </>
  );
}
