import { fireEvent, screen } from "@testing-library/react";
import { render } from "../../i18n/render-with-locale";
import { beforeEach, describe, expect, it } from "vitest";
import { AnnotationOverlay } from "@/components/app-workspace/pdf/annotation-overlay";
import { useWorkspaceV2Store } from "@/lib/stores/workspace-v2-store";
import type { SuggestionAnchorRecord } from "@/lib/workspace";
import type { SuggestionCard } from "@/lib/types";

const anchor: SuggestionAnchorRecord = {
  suggestion_id: "experience_0_0",
  section: "experience",
  text_anchor: "Helped with design",
  page_index: 0,
  rect: { x: 50, y: 100, w: 200, h: 14 },
  priority: "high_impact",
};

const suggestions: SuggestionCard[] = [
  {
    section: "experience",
    suggestions: [
      {
        priority: "high_impact",
        type: "impact_metric",
        text: "Show the outcome",
        originalText: "Helped with design",
        afterText: "Led the redesign of the onboarding flow",
      },
    ],
  },
];

function renderOverlay() {
  render(
    <AnnotationOverlay
      anchors={[anchor]}
      pageIndex={0}
      pageHeight={842}
      scale={0.5}
      suggestions={suggestions}
    />,
  );
}

function openCard() {
  fireEvent.click(
    screen.getByRole("button", { name: /Suggestion: Led the redesign/ }),
  );
  return screen.getByRole("dialog");
}

beforeEach(() =>
  useWorkspaceV2Store.setState({
    suggestionStatuses: {},
    activeSuggestionId: null,
    viewMode: "optimized",
  }),
);

describe("PDF annotations", () => {
  it("anchors the highlight to the scaled text rect", () => {
    renderOverlay();
    const hit = screen.getByRole("button", { name: /Suggestion:/ });
    expect(hit).toHaveStyle({ left: "25px", top: "50px", width: "100px" });
  });

  it("shows the current text and the suggestion in an ink card", () => {
    renderOverlay();
    const card = openCard();
    expect(card).toHaveTextContent("Current:");
    expect(card).toHaveTextContent("Helped with design");
    expect(card).toHaveTextContent(
      "Suggestion: Led the redesign of the onboarding flow",
    );
    expect(card).toHaveStyle({ top: "67px" });
  });

  it("applies a suggestion", () => {
    renderOverlay();
    openCard();
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(
      useWorkspaceV2Store.getState().suggestionStatuses[anchor.suggestion_id],
    ).toBe("applied");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByText("Led the redesign of the onboarding flow"),
    ).toBeInTheDocument();
  });

  it("dismisses a suggestion", () => {
    renderOverlay();
    openCard();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(
      useWorkspaceV2Store.getState().suggestionStatuses[anchor.suggestion_id],
    ).toBe("dismissed");
    expect(
      screen.queryByRole("button", { name: /Suggestion:/ }),
    ).not.toBeInTheDocument();
  });

  it("closes the card on Escape", () => {
    renderOverlay();
    openCard();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
