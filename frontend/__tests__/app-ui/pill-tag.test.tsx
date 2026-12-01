import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Pill } from "@/components/app-ui/pill";
import { Tag } from "@/components/app-ui/tag";

afterEach(cleanup);

describe("Pill", () => {
  it("renders a button that defaults to type button and fires clicks", () => {
    const onClick = vi.fn();
    render(<Pill onClick={onClick}>Save</Pill>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
  it("renders a link when given an href", () => {
    render(
      <Pill href="/app" variant="ink" size="sm">
        Open
      </Pill>,
    );
    expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute(
      "href",
      "/app",
    );
  });
  it("applies variant, size and round classes", () => {
    render(
      <Pill variant="punk" size="sm" round aria-label="Next">
        →
      </Pill>,
    );
    const className = screen.getByRole("button", { name: "Next" }).className;
    expect(className).toMatch(/punk/);
    expect(className).toMatch(/sm/);
    expect(className).toMatch(/round/);
  });
  it("does not fire clicks while disabled", () => {
    const onClick = vi.fn();
    render(
      <Pill disabled onClick={onClick}>
        Done
      </Pill>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Tag", () => {
  it.each(["ink", "white", "punk", "red", "points"] as const)(
    "renders the %s variant",
    (variant) => {
      render(<Tag variant={variant}>+3</Tag>);
      expect(screen.getByText("+3").className).toMatch(new RegExp(variant));
    },
  );
});
