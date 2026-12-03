import { fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { describe, expect, it, vi } from "vitest";
import { EditorInlinePopover } from "@/components/app-workspace/editor-inline-popover";
import { createEditor } from "../toolbar/editor-fixture";

const requestInlineRewrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/app-api/workspace", () => ({ requestInlineRewrite }));

function highlight(selectedText: string) {
  return {
    selectedText,
    rect: DOMRect.fromRect({ x: 100, y: 100, width: 80, height: 18 }),
    onHighlight: vi.fn(),
    onSelection: vi.fn(),
    close: vi.fn(),
  };
}

function liveSelection(collapsed: boolean) {
  window.getSelection = vi.fn().mockReturnValue({
    isCollapsed: collapsed,
  }) as unknown as typeof window.getSelection;
}

describe("editor Ask Pathy", () => {
  it("renders nothing without a selection", () => {
    render(
      <EditorInlinePopover
        jobId="job-1"
        source=""
        editor={null}
        highlight={highlight("")}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "Ask Pathy" }),
    ).not.toBeInTheDocument();
  });

  it("rewrites the selected text in the document", async () => {
    liveSelection(false);
    const editor = createEditor("<p>Led the design team</p>");
    requestInlineRewrite.mockResolvedValueOnce("Directed the design team");
    render(
      <EditorInlinePopover
        jobId="job-1"
        source="Led the design team"
        editor={editor}
        highlight={highlight("Led the design team")}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ask Pathy" }));
    fireEvent.click(screen.getByRole("button", { name: "Stronger verb" }));
    fireEvent.click(screen.getByRole("button", { name: "Rewrite" }));
    fireEvent.click(await screen.findByRole("button", { name: "Use this" }));
    expect(requestInlineRewrite).toHaveBeenCalledWith(
      "job-1",
      "Led the design team",
      expect.stringContaining("stronger action verb"),
    );
    expect(editor.getText()).toBe("Directed the design team");
    expect(screen.getByText(/Done, it's in/)).toBeVisible();
    editor.destroy();
  });

  it("opens straight away for a clicked suggestion mark", () => {
    liveSelection(true);
    render(
      <EditorInlinePopover
        jobId="job-1"
        source=""
        editor={null}
        highlight={highlight("Fix this line")}
      />,
    );
    expect(
      screen.getByRole("dialog", { name: "Edit with Pathy" }),
    ).toBeVisible();
  });
});
