import type { Material } from 'three';
import { createFullscreenGeometry } from '@/core/gpu/FullscreenPass';

/** Shared by every fullscreen scene and kept for the life of the page (three vertices). */
const geometry = createFullscreenGeometry();

export function FullscreenMesh({ material }: { material: Material }) {
  return <mesh frustumCulled={false} geometry={geometry} material={material} dispose={null} />;
}
