import type { PerspectiveCamera } from 'three';

type Vec3 = readonly [number, number, number];

/**
 * Projection of the current frame in CSS pixels, written by the camera driver and read by the
 * labels drawn over the scene. Mutable on purpose: it changes every frame.
 */
export const view = {
  width: 1,
  height: 1,
  /** Screen position of the origin of the scene. */
  cx: 0,
  cy: 0,
  /** Pixels per unit of tangent. */
  focal: 1,
  right: [1, 0, 0] as Vec3,
  up: [0, 1, 0] as Vec3,
  toCamera: [0, 0, 1] as Vec3,
  distance: 1,
};

export function captureView(camera: PerspectiveCamera, width: number, height: number, shift: readonly [number, number]): void {
  const m = camera.matrixWorld.elements;
  view.width = width;
  view.height = height;
  view.cx = width * (0.5 + shift[0]);
  view.cy = height * (0.5 + shift[1]);
  view.focal = height / 2 / Math.tan((camera.fov * Math.PI) / 360);
  view.right = [m[0], m[1], m[2]];
  view.up = [m[4], m[5], m[6]];
  view.toCamera = [m[8], m[9], m[10]];
  view.distance = camera.position.length();
}
