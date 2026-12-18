import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import CvsEmptyOrbit from "@/components/app-cvs/cvs-empty-orbit";

afterEach(cleanup);

describe("CvsEmptyOrbit", () => {
  it("renders one decorative svg with rings, dots and five sparkles", () => {
    const { container } = render(<CvsEmptyOrbit />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(1);
    expect(svgs[0]).toHaveAttribute("aria-hidden", "true");
    expect(svgs[0]).toHaveAttribute("viewBox", "0 0 480 480");
    expect(container.querySelectorAll("circle")).toHaveLength(5);
    expect(container.querySelectorAll("path")).toHaveLength(5);
    expect(container.querySelectorAll("ellipse")).toHaveLength(1);
  });

  it("points the halo and floor at their own gradient and blur", () => {
    const { container } = render(<CvsEmptyOrbit />);
    const gradient = container.querySelector("radialGradient");
    const blur = container.querySelector("filter");
    expect(container.querySelector("circle")).toHaveAttribute(
      "fill",
      `url(#${gradient?.id})`,
    );
    expect(container.querySelector("ellipse")).toHaveAttribute(
      "filter",
      `url(#${blur?.id})`,
    );
  });

  it("gives each orbit unique ids when rendered twice", () => {
    const { container } = render(
      <>
        <CvsEmptyOrbit />
        <CvsEmptyOrbit />
      </>,
    );
    const ids = Array.from(container.querySelectorAll("[id]"), (el) => el.id);
    expect(new Set(ids).size).toBe(4);
  });
});
