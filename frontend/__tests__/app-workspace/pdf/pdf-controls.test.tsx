import { fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { describe, expect, it, vi } from "vitest";
import { PdfControls } from "@/components/app-workspace/pdf/pdf-controls";

function renderControls(
  overrides: Partial<Parameters<typeof PdfControls>[0]> = {},
) {
  const spies = { onZoom: vi.fn(), onFit: vi.fn(), onPage: vi.fn() };
  render(<PdfControls zoom={1} page={1} total={2} {...spies} {...overrides} />);
  return spies;
}

describe("PDF controls", () => {
  it("shows zoom and page position", () => {
    renderControls({ zoom: 1.2, page: 1, total: 2 });
    expect(screen.getByText("120%")).toBeVisible();
    expect(screen.getByText("1 / 2")).toBeVisible();
  });

  it("zooms, fits and turns pages", () => {
    const props = renderControls();
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    fireEvent.click(screen.getByRole("button", { name: "Zoom out" }));
    fireEvent.click(screen.getByRole("button", { name: "Fit to screen" }));
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(props.onZoom.mock.calls).toEqual([[1], [-1]]);
    expect(props.onFit).toHaveBeenCalledOnce();
    expect(props.onPage).toHaveBeenCalledWith(1);
    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
  });

  it("toggles the analysis panel when the workspace wires it", () => {
    const onTogglePanel = vi.fn();
    renderControls({ panelOpen: true, onTogglePanel });
    const toggle = screen.getByRole("button", { name: "Analysis panel" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(toggle);
    expect(onTogglePanel).toHaveBeenCalledOnce();
  });

  it("speaks Indonesian", () => {
    render(
      <PdfControls
        zoom={1}
        page={1}
        total={1}
        onZoom={vi.fn()}
        onFit={vi.fn()}
        onPage={vi.fn()}
      />,
      "id",
    );
    expect(screen.getByRole("button", { name: "Pas layar" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Perbesar" })).toBeVisible();
  });
});
