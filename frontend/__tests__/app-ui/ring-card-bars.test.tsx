import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ScoreRing } from "@/components/app-ui/score-ring";
import { Card } from "@/components/app-ui/card";
import { YellowBars } from "@/components/app-ui/yellow-bars";

afterEach(cleanup);

describe("ScoreRing", () => {
  it("labels the ring and draws a proportional arc", () => {
    render(<ScoreRing score={50} label="50 out of 100" size={90} />);
    const ring = screen.getByRole("img", { name: "50 out of 100" });
    expect(ring).toHaveAttribute("width", "90");
    const arc = ring.querySelectorAll("circle")[1];
    const [drawn, total] = arc
      .getAttribute("stroke-dasharray")!
      .split(" ")
      .map(Number);
    expect(drawn / total).toBeCloseTo(0.5, 2);
    expect(ring).toHaveTextContent("50");
  });
  it("clamps the arc but keeps the printed score", () => {
    render(<ScoreRing score={140} label="ring" track="red" text="blue" />);
    const ring = screen.getByRole("img", { name: "ring" });
    const [track, arc] = ring.querySelectorAll("circle");
    const [drawn, total] = arc
      .getAttribute("stroke-dasharray")!
      .split(" ")
      .map(Number);
    expect(drawn).toBeCloseTo(total, 0);
    expect(track).toHaveAttribute("stroke", "red");
    expect(ring.querySelector("text")).toHaveAttribute("fill", "blue");
  });
});

describe("Card", () => {
  it("renders a labelled section with tone and span classes", () => {
    render(
      <Card tone="ink" span={5} aria-label="Score">
        body
      </Card>,
    );
    const card = screen.getByRole("region", { name: "Score" });
    expect(card.className).toMatch(/ink/);
    expect(card.className).toMatch(/span5/);
  });
});

describe("YellowBars", () => {
  it("renders one bar per item with its width and value", () => {
    render(
      <YellowBars
        bars={[
          { label: "Impact", value: 64 },
          { label: "Relevance", value: 86 },
        ]}
      />,
    );
    expect(screen.getByText("Impact")).toBeTruthy();
    expect(screen.getByText("86")).toBeTruthy();
    const fills = document.querySelectorAll("i");
    expect(fills[0]).toHaveStyle({ width: "64%" });
    expect(fills[1].className).toMatch(/strong/);
    expect(fills[0].className).not.toMatch(/strong/);
  });
});
