import type {
  Mesh,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import type { ThreeKit } from "@/lib/three-loader";
import { FIELD_OF_VIEW } from "@/lib/landing-laptop-model";
import { keysForText, type AnimatedParts } from "./animation";
import { bodySteps } from "./body";
import { keyboardSteps } from "./keyboard";
import { buildLid } from "./lid";
import { buildEnvironment, buildLighting } from "./lighting";
import { createMaterials } from "./materials";
import { isCompact } from "./renderer";
import { createScreenSurface } from "./screen-canvas";

const TEXTURE_SLOTS = ["map", "emissiveMap", "roughnessMap", "normalMap"];

export function textureUploads(renderer: WebGLRenderer, scene: Scene) {
  const textures = new Set<Texture>();
  scene.traverse((object) => {
    [(object as Mesh).material].flat().forEach((material) => {
      TEXTURE_SLOTS.forEach((slot) => {
        const texture = (material as unknown as Record<string, unknown>)?.[
          slot
        ];
        if (texture) {
          textures.add(texture as Texture);
        }
      });
    });
  });
  return [...textures].map((texture) => () => renderer.initTexture(texture));
}

export function shaderCompiles(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: PerspectiveCamera,
) {
  const firstWithMaterial = new Map<unknown, Mesh>();
  scene.traverse((object) => {
    const mesh = object as Mesh;
    [mesh.material].flat().forEach((material) => {
      if (material && !firstWithMaterial.has(material)) {
        firstWithMaterial.set(material, mesh);
      }
    });
  });
  return [...firstWithMaterial.values()].map(
    (mesh) => () => renderer.compile(mesh, camera, scene),
  );
}

export function planSceneBuild(
  kit: ThreeKit,
  renderer: WebGLRenderer,
  width: number,
  onAssetReady: () => void,
) {
  const scene = new kit.THREE.Scene();
  const camera: PerspectiveCamera = new kit.THREE.PerspectiveCamera(
    FIELD_OF_VIEW,
    1,
    20,
    400,
  );
  const materials = createMaterials(kit);
  const laptop = new kit.THREE.Group();
  scene.add(laptop);
  const body = bodySteps(kit, materials, laptop);
  const keyboard = keyboardSteps(kit, materials, laptop);
  let environment!: WebGLRenderTarget;
  let lights!: ReturnType<typeof buildLighting>;
  let surface!: ReturnType<typeof createScreenSurface>;
  let lidParts!: ReturnType<typeof buildLid>;
  const steps: Array<() => void> = [
    () => {
      environment = buildEnvironment(kit, renderer, scene);
    },
    () => {
      lights = buildLighting(kit, scene, isCompact(width));
    },
    ...body.steps,
    ...keyboard.steps,
    () => {
      surface = createScreenSurface(kit, onAssetReady);
    },
    () => {
      lidParts = buildLid(kit, materials, laptop, surface.texture);
    },
  ];
  const finish = () => {
    const parts: AnimatedParts = {
      lid: lidParts.lid,
      keys: keyboard.keys,
      legendMaterials: keyboard.legendMaterials,
      ledMaterial: lidParts.ledMaterial,
      trackpad: body.trackpad(),
      screenLight: lights.screenLight,
      ground: lights.ground,
      drawScreen: surface.draw,
    };
    return {
      parts,
      textKeys: keysForText(keyboard.keys),
      surface,
      environment,
    };
  };
  return { scene, camera, steps, finish };
}
