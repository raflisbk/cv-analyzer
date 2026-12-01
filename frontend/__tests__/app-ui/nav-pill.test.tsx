import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { NavPill } from "@/components/app-ui/nav-pill";

afterEach(cleanup);

const items = [
  { id: "editor", label: "Editor" },
  { id: "report", label: "Report", value: 5, attention: true },
];

describe("NavPill", () => {
  it("marks the active item with aria-pressed by default", () => {
    render(
      <NavPill items={items} active="editor" onSelect={vi.fn()} label="View" />,
    );
    expect(screen.getByRole("navigation", { name: "View" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Editor" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Report 5" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
  it("uses aria-current for a vertical section rail", () => {
    render(
      <NavPill
        items={items}
        active="report"
        onSelect={vi.fn()}
        label="Sections"
        orientation="vertical"
        indicator="current"
      />,
    );
    const report = screen.getByRole("button", { name: "Report 5" });
    expect(report).toHaveAttribute("aria-current", "true");
    expect(report).not.toHaveAttribute("aria-pressed");
    expect(screen.getByText("5").className).toMatch(/attention/);
  });
  it("calls onSelect with the item id", () => {
    const onSelect = vi.fn();
    render(
      <NavPill items={items} active="editor" onSelect={onSelect} label="V" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Report 5" }));
    expect(onSelect).toHaveBeenCalledWith("report");
  });
});
