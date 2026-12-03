"use client";

import Image from "next/image";
import { createPortal } from "react-dom";
import { useT } from "@/components/i18n/i18n-provider";
import { placePill } from "./placement";
import styles from "./ask-pathy-pill.module.css";

export function AskPathyPill({
  rect,
  onOpen,
}: {
  rect: DOMRect;
  onOpen: () => void;
}) {
  const { t } = useT();
  const position = placePill(rect, {
    width: window.innerWidth,
    height: window.innerHeight,
  });
  return createPortal(
    <button
      type="button"
      className={styles.pill}
      style={position}
      data-ask-pathy=""
      onMouseDown={(event) => event.preventDefault()}
      onClick={onOpen}
    >
      <Image
        className={styles.face}
        src="/pathy/pathy-face.svg"
        alt=""
        width={30}
        height={35}
      />
      {t("appWorkspace.inline.label")}
    </button>,
    document.body,
  );
}
