import {
  loadThree,
  preloadThree,
  whenIdle,
  type ThreeKit,
} from "@/lib/three-loader";
import { whenIntroDone } from "@/components/landing/scroll-lock/guards";
import { laptopProgress } from "@/lib/landing-laptop";
import { LAPTOP_PROGRESS_EVENT } from "./progress-event";
import { idleClock } from "./idle-clock";
import { measureFit } from "./fit-measure";
import { isCompact } from "./renderer";
import type { LaptopRenderer } from "./scene";

export type LaptopStatus = "ready" | "failed";

const PRELOAD_MARGIN = "200% 0px 200% 0px";
const PREBUILD_DELAY_MS = 1000;

function observeIntersection(
  panel: HTMLElement,
  options: IntersectionObserverInit,
  onChange: (intersecting: boolean) => void,
) {
  const observer = new IntersectionObserver(
    (entries) => onChange(entries.some((entry) => entry.isIntersecting)),
    options,
  );
  observer.observe(panel);
  return observer;
}

interface LaptopState {
  disposed: boolean;
  visible: boolean;
  frame: number;
  progress: number;
  renderedKey: string;
  renderedSize: string;
  renderer: LaptopRenderer | null;
  canvas: HTMLCanvasElement | null;
}

function drawingSurface(state: LaptopState, host: HTMLElement) {
  return state.canvas ?? host;
}

function drawFrame(state: LaptopState, host: HTMLElement, panel: HTMLElement) {
  state.frame = 0;
  const fit = measureFit(drawingSurface(state, host), panel);
  if (!state.renderer || !state.visible || !fit) {
    return;
  }
  const key = JSON.stringify([state.progress, fit]);
  if (key === state.renderedKey) {
    return;
  }
  state.renderedKey = key;
  state.renderer.render(state.progress, fit);
  const { geometries, textures } = state.renderer.stats();
  host.dataset.glGeometries = String(geometries);
  host.dataset.glTextures = String(textures);
}

function resizeToSurface(
  state: LaptopState,
  host: HTMLElement,
  panel: HTMLElement,
) {
  const { clientWidth, clientHeight } = drawingSurface(state, host);
  const size = `${clientWidth}x${clientHeight}`;
  if (
    !state.renderer ||
    clientWidth === 0 ||
    clientHeight === 0 ||
    size === state.renderedSize
  ) {
    return;
  }
  state.renderedSize = size;
  state.renderer.resize(clientWidth, clientHeight);
  state.renderedKey = "";
  drawFrame(state, host, panel);
}

type SceneModule = typeof import("./scene");

async function attachRenderer(
  state: LaptopState,
  host: HTMLElement,
  [kit, scene]: [ThreeKit, SceneModule],
  label: string,
  request: () => void,
) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
  host.appendChild(canvas);
  state.canvas = canvas;
  const renderer = await scene.createLaptopRenderer(
    kit,
    canvas,
    canvas.clientWidth,
    request,
    idleClock,
  );
  if (state.disposed) {
    renderer?.dispose();
    return false;
  }
  if (!renderer) {
    canvas.remove();
    return false;
  }
  state.renderer = renderer;
  return true;
}

export function mountLaptopController(
  host: HTMLElement,
  panel: HTMLElement,
  label: string,
  onStatus: (status: LaptopStatus) => void,
) {
  const state: LaptopState = {
    disposed: false,
    visible: false,
    frame: 0,
    progress: laptopProgress(Number(panel.dataset.laptopProgress || 0)).scene,
    renderedKey: "",
    renderedSize: "",
    renderer: null,
    canvas: null,
  };
  const request = () => {
    if (!state.frame && !state.disposed) {
      state.frame = requestAnimationFrame(() => drawFrame(state, host, panel));
    }
  };
  const resize = () => resizeToSurface(state, host, panel);
  const resizeObserver = new ResizeObserver(resize);
  const onProgress = (event: Event) => {
    state.progress = (event as CustomEvent<{ scene: number }>).detail.scene;
    request();
  };
  const build = async (modules: [ThreeKit, SceneModule]) => {
    if (state.disposed) {
      return;
    }
    if (!(await attachRenderer(state, host, modules, label, request))) {
      if (!state.disposed) {
        onStatus("failed");
      }
      return;
    }
    resize();
    resizeObserver.observe(drawingSurface(state, host));
    onStatus("ready");
  };
  let started = false;
  const begin = () => {
    if (started || state.disposed) {
      return;
    }
    started = true;
    Promise.all([loadThree(), import("./scene")])
      .then(build)
      .catch(() => !state.disposed && onStatus("failed"));
  };
  const preload = observeIntersection(
    panel,
    { rootMargin: PRELOAD_MARGIN },
    (near) => near && begin(),
  );
  const watch = observeIntersection(panel, {}, (visible) => {
    state.visible = visible;
    if (visible) {
      state.renderedKey = "";
      request();
    }
  });
  panel.addEventListener(LAPTOP_PROGRESS_EVENT, onProgress);
  let startTimer: ReturnType<typeof setTimeout> | undefined;
  const cancelIntroWait = whenIntroDone(() => {
    preloadThree();
    if (!isCompact(window.innerWidth)) {
      startTimer = setTimeout(() => whenIdle(begin), PREBUILD_DELAY_MS);
    }
  });
  const cancelPreload = () => {
    cancelIntroWait();
    clearTimeout(startTimer);
  };
  return () => {
    state.disposed = true;
    cancelPreload();
    cancelAnimationFrame(state.frame);
    panel.removeEventListener(LAPTOP_PROGRESS_EVENT, onProgress);
    preload.disconnect();
    watch.disconnect();
    resizeObserver.disconnect();
    state.renderer?.dispose();
    state.canvas?.remove();
  };
}
