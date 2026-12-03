import { fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { describe, expect, it, vi } from "vitest";
import { AskPathyResult } from "@/components/app-workspace/ask-pathy/ask-pathy-result";

function renderResult(rewrite: string, accept = vi.fn()) {
  render(
    <AskPathyResult
      text="Original line"
      rewrite={rewrite}
      accept={accept}
      retry={vi.fn()}
      cancel={vi.fn()}
    />,
  );
  return accept;
}

describe("ask pathy result", () => {
  it("shows the proposed rewrite next to the original and applies it", () => {
    const accept = renderResult("Improved line");
    expect(screen.getByLabelText("Before")).toHaveTextContent("Original line");
    expect(screen.getByLabelText("After")).toHaveTextContent("Improved line");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Use this" }));
    expect(accept).toHaveBeenCalledWith("");
  });

  it("asks for the user's real number when the rewrite needs one", () => {
    const accept = renderResult("Cut costs by [number] percent");
    const input = screen.getByLabelText(/Use your real number/);
    fireEvent.change(input, { target: { value: "30" } });
    fireEvent.click(screen.getByRole("button", { name: "Use this" }));
    expect(accept).toHaveBeenCalledWith("30");
  });
});
