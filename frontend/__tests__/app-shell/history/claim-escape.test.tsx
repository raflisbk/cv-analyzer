import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { claimEscape } from "@/components/app-shell/history/claim-escape";

describe("claimEscape", () => {
  it("stops sibling document listeners so the drawer stays open", () => {
    const sibling = vi.fn();
    document.addEventListener("keydown", sibling, { capture: false });
    render(<input aria-label="field" onKeyDown={claimEscape} />);
    const immediate = vi.spyOn(Event.prototype, "stopImmediatePropagation");
    fireEvent.keyDown(screen.getByLabelText("field"), { key: "Escape" });
    document.removeEventListener("keydown", sibling);
    expect(immediate).toHaveBeenCalled();
    expect(sibling).not.toHaveBeenCalled();
    immediate.mockRestore();
  });
});
