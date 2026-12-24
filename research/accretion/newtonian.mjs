/**
 * The shader of AETHER with the disk it had up to version 0.2.4. Written as the reverse of the change made in phase
 * C.2, so that a comparison can only show the profile. capture.mjs checks the outcome against the fingerprint taken
 * in phase A: the restored shader is the old one, to the byte.
 */
const CHANGES = [
  [`//                     by a static observer, gravitational and Doppler shifts of circular orbits,
//                     flux of a thin relativistic disk without torque at its inner edge.
`, `//                     by a static observer, gravitational and Doppler shifts of circular orbits.
`],
  ['uniform highp sampler2D uDiskTable; // smooth part of the flux of the disk\n', ''],
  [`uniform float uDiskScale;    // makes the greatest flux 1
uniform float uDiskSlack;    // 1 - sqrt(3 / uRin), exact
`, ''],
  [/\/\/ Flux of the disk over its greatest value[\s\S]*?\n}\n\n/, ''],
  ['  float relative = g * sqrt(sqrt(diskFlux(r))); // temperature over the greatest one, as received\n', `  float x = uRin / r;
  float profile = pow(x, 0.75) * pow(max(1.0 - sqrt(x), 0.0), 0.25) / 0.48796;
  float relative = g * profile;
`],
];

export function newtonian(shader) {
  return CHANGES.reduce((text, [now, before]) => {
    const next = text.replace(now, () => before);
    if (next === text) throw new Error(`not found in the shader: ${String(now).slice(0, 60)}`);
    return next;
  }, shader);
}

/** Writes in the red channel the radius where a ray first meets the disk. Geometry only, for the measures. */
export const firstCrossing = (shader) =>
  shader
    .replace('in vec2 vUv;', () => 'float firstRadius = 0.0;\nin vec2 vUv;')
    .replace('if (r <= uRin || r >= uRout) return;', (line) => `${line}\n  if (firstRadius == 0.0) firstRadius = r;`)
    .replace('Light light = trace(dir);', (line) => `${line}\n  outColor = vec4(firstRadius, 0.0, 0.0, 1.0);\n  return;`);
