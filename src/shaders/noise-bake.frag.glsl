// Bakes four tileable noise fields into one RGBA texture (mipmapped afterwards).
// Cells are elongated along u, the direction of the orbital motion: gas is sheared into filaments.
// Detail grows more slowly along u, or minification would leave combs across the filaments.
//   R  fbm, broad          G  ridged fbm, filaments
//   B  fbm, fine           A  fbm, broad, independent of R
precision highp float;
in vec2 vUv;
out vec4 outColor;

vec2 hash2(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

// Gradient noise that repeats every `period` cells.
float gnoise(vec2 p, vec2 period, float seed) {
  vec2 i = floor(p);
  vec2 f = p - i;
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  #define G(o) dot(hash2(mod(i + o, period) + seed), f - o)
  return mix(mix(G(vec2(0, 0)), G(vec2(1, 0)), u.x), mix(G(vec2(0, 1)), G(vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 uv, vec2 cells, int octaves, float seed) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < octaves; i++) {
    sum += amp * gnoise(uv * cells, cells, seed + float(i) * 17.0);
    cells *= vec2(i % 2 == 1 ? 2.0 : 1.0, 2.0);
    amp *= 0.55;
  }
  return sum;
}

float ridged(vec2 uv, vec2 cells, int octaves, float seed) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < octaves; i++) {
    float n = 1.0 - abs(gnoise(uv * cells, cells, seed + float(i) * 13.0)) * 2.2;
    sum += amp * n * n;
    cells *= vec2(i % 2 == 1 ? 2.0 : 1.0, 2.0);
    amp *= 0.5;
  }
  return sum;
}

void main() {
  float broad = fbm(vUv, vec2(2.0, 8.0), 6, 3.0);
  float warp = broad * 0.05;
  outColor = clamp(vec4(
    0.5 + broad * 1.1,
    ridged(vUv + warp, vec2(3.0, 12.0), 5, 71.0),
    0.5 + fbm(vUv + warp, vec2(6.0, 28.0), 4, 131.0) * 1.2,
    0.5 + fbm(vUv, vec2(2.0, 6.0), 6, 211.0) * 1.1
  ), 0.0, 1.0);
}
