/**
 * How the light of a scene is shown, once it has been computed. A preference of the visitor, kept: it changes what the
 * eye sees and nothing that is measured.
 *
 * - `aether`: softens contrasts so that nothing is lost. An interpretation, and the default.
 * - `camera`: exposure that follows the light received.
 * - `fixed`: one exposure for everything, to compare.
 */
export const BRIGHTNESS = ['aether', 'camera', 'fixed'] as const;
export type Brightness = (typeof BRIGHTNESS)[number];
