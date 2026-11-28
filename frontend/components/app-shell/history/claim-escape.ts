import type { KeyboardEvent } from "react";

export function claimEscape(event: KeyboardEvent) {
  event.preventDefault();
  event.stopPropagation();
  event.nativeEvent.stopImmediatePropagation();
}
