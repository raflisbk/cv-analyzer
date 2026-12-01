import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent } from "@testing-library/react";
import { createRef } from "react";
import { render } from "../i18n/render-with-locale";
import { EditorFrame } from "@/components/app-workspace/editor-frame";

afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
});

function renderFrame(zoom = 100) {
  const onHighlight = vi.fn();
  const onSelection = vi.fn();
  const view = render(
    <EditorFrame
      frame={createRef<HTMLDivElement>()}
      editor={null}
      zoom={zoom}
      onSelection={onSelection}
      onHighlight={onHighlight}
    />,
  );
  const paper = view.container.querySelector<HTMLElement>("[style]")!;
  const mark = document.createElement("span");
  mark.dataset.fixId = "fix-1";
  mark.textContent = "Built dashboards";
  paper.appendChild(mark);
  return { mark, paper, onHighlight, onSelection };
}

it("opens the fix when a suggestion mark is clicked with no selection", () => {
  const { mark, onHighlight } = renderFrame();
  fireEvent.click(mark);
  expect(onHighlight).toHaveBeenCalledWith(mark);
});

it("does not open the fix when the click ends a text selection inside a mark", () => {
  const { mark, onHighlight, onSelection } = renderFrame();
  const range = document.createRange();
  range.setStart(mark.firstChild!, 0);
  range.setEnd(mark.firstChild!, 5);
  window.getSelection()!.addRange(range);
  fireEvent.mouseUp(mark);
  fireEvent.click(mark);
  expect(onSelection).toHaveBeenCalled();
  expect(onHighlight).not.toHaveBeenCalled();
  expect(window.getSelection()!.toString()).toBe("Built");
});

it("scales the paper with the zoom level", () => {
  const { paper } = renderFrame(120);
  expect(paper.style.zoom).toBe("1.2");
});
