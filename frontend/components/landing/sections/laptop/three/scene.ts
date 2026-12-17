import type { Material, Mesh, Texture } from "three";
import type { ThreeKit } from "@/lib/three-loader";
import { cameraPose, type Fit } from "@/lib/landing-laptop-camera";
import { applyProgress, shadowKey } from "./animation";
import { planSceneBuild, shaderCompiles, textureUploads } from "./build-steps";
import { createRenderer, pixelRatioFor } from "./renderer";
import { frameClock, runSlices, type SliceClock } from "./slices";
import { warmRender } from "./warm-render";

export interface LaptopRenderer {
  render: (progress: number, fit: Fit) => void;
  resize: (width: number, height: number) => void;
  stats: () => { geometries: number; textures: number };
  dispose: () => void;
}

function disposeMaterial(material: Material) {
  Object.values(material).forEach((value) => {
    if (value && (value as Texture).isTexture) {
      (value as Texture).dispose();
    }
  });
  material.dispose();
}

function disposeObjects(scene: import("three").Scene) {
  scene.traverse((object) => {
    const mesh = object as Mesh;
    mesh.geometry?.dispose();
    [mesh.material]
      .flat()
      .forEach((material) => material && disposeMaterial(material));
  });
}

export async function createLaptopRenderer(
  kit: ThreeKit,
  canvas: HTMLCanvasElement,
  width: number,
  onAssetReady: () => void,
  clock: SliceClock = frameClock,
): Promise<LaptopRenderer | null> {
  const renderer = createRenderer(kit, canvas);
  if (!renderer) {
    return null;
  }
  const plan = planSceneBuild(kit, renderer, width, onAssetReady);
  const { scene, camera } = plan;
  try {
    await runSlices(plan.steps, clock);
    await runSlices(textureUploads(renderer, scene), clock);
    await runSlices(shaderCompiles(renderer, scene, camera), clock);
    await renderer.compileAsync(scene, camera);
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  const { parts, textKeys, surface, environment } = plan.finish();
  applyProgress(parts, textKeys, 0);
  renderer.shadowMap.needsUpdate = true;
  warmRender(renderer, scene, camera);
  let shadow = shadowKey(0);
  let size = { width: 1, height: 1 };
  return {
    render(progress, fit) {
      applyProgress(parts, textKeys, progress);
      if (shadowKey(progress) !== shadow) {
        shadow = shadowKey(progress);
        renderer.shadowMap.needsUpdate = true;
      }
      const pose = cameraPose(progress, fit);
      camera.position.set(...pose.position);
      camera.lookAt(...pose.target);
      camera.setViewOffset(
        size.width,
        size.height,
        -pose.shift.x,
        -pose.shift.y,
        size.width,
        size.height,
      );
      renderer.render(scene, camera);
    },
    resize(nextWidth, nextHeight) {
      size = { width: nextWidth, height: nextHeight };
      renderer.setPixelRatio(pixelRatioFor());
      renderer.setSize(nextWidth, nextHeight, false);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
    },
    stats: () => ({
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }),
    dispose() {
      surface.dispose();
      disposeObjects(scene);
      scene.environment = null;
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
