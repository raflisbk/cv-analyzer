import { isTall } from "./plan";
import { collectBlocks, type Block } from "./sections";

type MarkerSpec = { key: string; top: number; height: number; edge: string };

function markerSpecs(blocks: Block[], viewportHeight: number): MarkerSpec[] {
  return blocks.flatMap((block): MarkerSpec[] => {
    if (!isTall(block, viewportHeight)) {
      return [{ key: block.id, top: block.top, height: 1, edge: "start" }];
    }
    const span = block.bottom - block.top;
    return [
      { key: block.id, top: block.top, height: span, edge: "start" },
      { key: `${block.id}-end`, top: block.bottom - 1, height: 1, edge: "end" },
    ];
  });
}

function placeMarker(marker: HTMLElement, spec: MarkerSpec, origin: number) {
  marker.style.top = `${spec.top - origin}px`;
  marker.style.height = `${spec.height}px`;
  marker.dataset.snapEdge = spec.edge;
}

export function createSnapMarkers() {
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.landingSnapLayer = "";
  document.body.appendChild(layer);
  const markers = new Map<string, HTMLElement>();
  return {
    build() {
      const origin = layer.getBoundingClientRect().top + window.scrollY;
      const specs = markerSpecs(collectBlocks(), window.innerHeight);
      const keys = new Set(specs.map((spec) => spec.key));
      markers.forEach((marker, key) => {
        if (!keys.has(key)) {
          marker.remove();
          markers.delete(key);
        }
      });
      specs.forEach((spec) => {
        const marker = markers.get(spec.key) ?? document.createElement("div");
        placeMarker(marker, spec, origin);
        if (!markers.has(spec.key)) {
          markers.set(spec.key, marker);
          layer.appendChild(marker);
        }
      });
    },
    remove: () => layer.remove(),
  };
}
