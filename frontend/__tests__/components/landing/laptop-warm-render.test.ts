import { describe, expect, it, vi } from "vitest";
import type { Camera, Object3D, Scene, WebGLRenderer } from "three";
import { warmRender } from "@/components/landing/sections/laptop/three/warm-render";

function fakeScene(objects: Array<{ frustumCulled: boolean }>) {
  return {
    traverse: (visit: (object: Object3D) => void) =>
      objects.forEach((object) => visit(object as Object3D)),
  } as unknown as Scene;
}

describe("warmRender", () => {
  it("renders every object once with culling off, then restores culling", () => {
    const objects = [{ frustumCulled: true }, { frustumCulled: true }];
    const seen: boolean[] = [];
    const renderer = {
      render: vi.fn(() => objects.forEach((o) => seen.push(o.frustumCulled))),
    } as unknown as WebGLRenderer;
    warmRender(renderer, fakeScene(objects), {} as Camera);
    expect(renderer.render).toHaveBeenCalledOnce();
    expect(seen).toEqual([false, false]);
    expect(objects.map((o) => o.frustumCulled)).toEqual([true, true]);
  });

  it("restores culling when the render throws", () => {
    const objects = [{ frustumCulled: true }];
    const renderer = {
      render: vi.fn(() => {
        throw new Error("lost context");
      }),
    } as unknown as WebGLRenderer;
    expect(() =>
      warmRender(renderer, fakeScene(objects), {} as Camera),
    ).toThrow("lost context");
    expect(objects[0].frustumCulled).toBe(true);
  });
});
