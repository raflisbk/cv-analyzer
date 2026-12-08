import type { Camera, Object3D, Scene, WebGLRenderer } from "three";

export function warmRender(
  renderer: WebGLRenderer,
  scene: Scene,
  camera: Camera,
) {
  const culled: Object3D[] = [];
  scene.traverse((object) => {
    if (object.frustumCulled) {
      object.frustumCulled = false;
      culled.push(object);
    }
  });
  try {
    renderer.render(scene, camera);
  } finally {
    culled.forEach((object) => {
      object.frustumCulled = true;
    });
  }
}
