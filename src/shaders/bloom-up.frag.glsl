// 3x3 tent upsample, blended additively with the level above.
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uWeight;
in vec2 vUv;
out vec4 outColor;

vec3 S(float x, float y) { return texture(uSource, vUv + vec2(x, y) * uTexel).rgb; }

void main() {
  vec3 sum = S(0., 0.) * 4.0;
  sum += (S(-1., 0.) + S(1., 0.) + S(0., -1.) + S(0., 1.)) * 2.0;
  sum += S(-1., -1.) + S(1., -1.) + S(-1., 1.) + S(1., 1.);
  outColor = vec4(sum / 16.0 * uWeight, 1.0);
}
