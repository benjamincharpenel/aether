// 13-tap downsample (Jimenez, "Next Generation Post Processing in Call of Duty", SIGGRAPH 2014).
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform float uFirst; // 1 on the first level: weights by luminance to tame isolated bright pixels
in vec2 vUv;
out vec4 outColor;

vec3 S(float x, float y) { return texture(uSource, vUv + vec2(x, y) * uTexel).rgb; }

vec3 box(vec3 a, vec3 b, vec3 c, vec3 d) {
  vec4 w = vec4(1.0);
  if (uFirst > 0.5) {
    const vec3 L = vec3(0.2126, 0.7152, 0.0722);
    w = 1.0 / (1.0 + vec4(dot(a, L), dot(b, L), dot(c, L), dot(d, L)));
  }
  return (a * w.x + b * w.y + c * w.z + d * w.w) / (w.x + w.y + w.z + w.w);
}

void main() {
  vec3 a = S(-2., 2.), b = S(0., 2.), c = S(2., 2.);
  vec3 d = S(-2., 0.), e = S(0., 0.), f = S(2., 0.);
  vec3 g = S(-2., -2.), h = S(0., -2.), i = S(2., -2.);
  vec3 j = S(-1., 1.), k = S(1., 1.), l = S(-1., -1.), m = S(1., -1.);
  vec3 sum = box(j, k, l, m) * 0.5;
  sum += (box(a, b, d, e) + box(b, c, e, f) + box(d, e, g, h) + box(e, f, h, i)) * 0.125;
  outColor = vec4(sum, 1.0);
}
