import { containScreen, screenSize } from "@/lib/landing-laptop-screen";
import { POSTER_SCREEN } from "@/lib/landing-laptop-poster";
import { lerp, seg } from "@/lib/landing-laptop-timeline";

interface Placement {
  x: number;
  y: number;
  scale: number;
  alpha: number;
}

interface PanelLayout {
  width: number;
  height: number;
  area: DOMRect;
  anchor: DOMRect;
}

const SCREEN_ASPECT = screenSize.width / screenSize.height;
const writtenStyles = new WeakMap<HTMLElement, Map<string, string>>();

export function writeStyles(
  element: HTMLElement,
  styles: Record<string, string>,
) {
  let written = writtenStyles.get(element);
  if (!written) {
    written = new Map();
    writtenStyles.set(element, written);
  }
  for (const [name, value] of Object.entries(styles)) {
    if (written.get(name) !== value) {
      element.style.setProperty(name, value);
      written.set(name, value);
    }
  }
}

function measurePanel(panel: HTMLElement, poster: HTMLElement | null) {
  const anchor = poster
    ? panel.querySelector<HTMLElement>("[data-laptop-anchor]")
    : null;
  const width = panel.clientWidth;
  const height = panel.clientHeight;
  if (!anchor) {
    return { width, height, layout: null };
  }
  const layout: PanelLayout = {
    width,
    height,
    area: panel.getBoundingClientRect(),
    anchor: anchor.getBoundingClientRect(),
  };
  return { width, height, layout };
}

function posterPlacement(
  { area, anchor }: PanelLayout,
  zoom: number,
  fullScale: number,
  staticView: boolean,
): Placement {
  const width = anchor.width * POSTER_SCREEN.width;
  const centerX =
    anchor.left -
    area.left +
    anchor.width * (POSTER_SCREEN.x + POSTER_SCREEN.width / 2);
  const centerY =
    anchor.top -
    area.top +
    anchor.height * (POSTER_SCREEN.y + POSTER_SCREEN.height / 2);
  return {
    x: lerp(centerX - area.width / 2, 0, zoom),
    y: lerp(centerY - area.height / 2, 0, zoom),
    scale: lerp(width / screenSize.width, fullScale, zoom),
    alpha: staticView ? 0 : seg(zoom, 0.05, 0.4),
  };
}

function screenPlacement(
  poster: HTMLElement | null,
  layout: PanelLayout | null,
  zoom: number,
  fullScale: number,
  staticView: boolean,
): Placement {
  if (!poster) {
    return { x: 0, y: 0, scale: fullScale, alpha: seg(zoom, 0.9, 1) };
  }
  if (!layout) {
    return { x: 0, y: 0, scale: fullScale, alpha: 0 };
  }
  return posterPlacement(layout, zoom, fullScale, staticView);
}

function paintPoster(
  poster: HTMLElement,
  layout: PanelLayout | null,
  zoom: number,
) {
  if (layout) {
    writeStyles(poster, {
      left: `${layout.anchor.left - layout.area.left}px`,
      top: `${layout.anchor.top - layout.area.top}px`,
      width: `${layout.anchor.width}px`,
    });
  }
  writeStyles(poster, { opacity: String(1 - seg(zoom, 0.7, 1)) });
}

export function paintLaptopScreen(
  panel: HTMLElement,
  screen: HTMLElement,
  zoom: number,
  staticView: boolean,
) {
  const poster = panel.querySelector<HTMLElement>("[data-laptop-poster]");
  const { width, height, layout } = measurePanel(panel, poster);
  const full = containScreen(width, height, SCREEN_ASPECT).width;
  const fullScale = full / screenSize.width;
  const placement = screenPlacement(
    poster,
    layout,
    zoom,
    fullScale,
    staticView,
  );
  writeStyles(screen, {
    transform: `translate(${placement.x}px, ${placement.y}px) scale(${placement.scale})`,
    opacity: String(placement.alpha),
  });
  if (poster) {
    paintPoster(poster, layout, zoom);
  }
}
