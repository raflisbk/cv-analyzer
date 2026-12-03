"use client";

import { useState } from "react";
import { AskPathyPill } from "./ask-pathy-pill";
import { AskPathyPopover, type AskPathyTarget } from "./ask-pathy-popover";

interface Props {
  jobId: string;
  source: string;
  target: AskPathyTarget;
  startOpen?: boolean;
  onApply: (text: string) => boolean;
  onClose: () => void;
  returnFocus?: () => void;
}

export function AskPathy({ startOpen = false, ...props }: Props) {
  const [open, setOpen] = useState(startOpen);
  if (!open) {
    return (
      <AskPathyPill rect={props.target.rect} onOpen={() => setOpen(true)} />
    );
  }
  return <AskPathyPopover {...props} />;
}

export function askPathyKey(target: AskPathyTarget) {
  return `${target.text}:${Math.round(target.rect.top)}:${Math.round(target.rect.left)}`;
}
