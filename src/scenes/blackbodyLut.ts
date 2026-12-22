import type { DataTexture } from 'three';
import { createBlackbodyTexture } from '@/core/gpu/textures';

let texture: DataTexture | null = null;

/** 256 x 1 lookup shared by the sky and the disk, kept for the life of the page (2 kB). */
export const blackbodyLut = (): DataTexture => (texture ??= createBlackbodyTexture());
