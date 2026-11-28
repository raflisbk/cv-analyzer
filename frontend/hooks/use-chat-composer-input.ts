"use client";

import type { ClipboardEvent, DragEvent, KeyboardEvent } from "react";

export function useChatComposerInput(
  submit: () => void,
  choose: (file: File | undefined) => void,
) {
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  };
  const onPaste = (event: ClipboardEvent) => {
    const pasted = event.clipboardData.files[0];
    if (pasted) {
      event.preventDefault();
      choose(pasted);
    }
  };
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    choose(event.dataTransfer.files[0]);
  };
  return { onKeyDown, onPaste, onDrop };
}
