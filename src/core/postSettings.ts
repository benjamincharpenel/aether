import type { PostSettings } from '@/core/gpu/PostPipeline';

/** Written every frame by the active scene and read by the post pipeline; outside React on purpose. */
export const postSettings: PostSettings = { exposure: 1, bloom: 0.6, fade: 0 };
