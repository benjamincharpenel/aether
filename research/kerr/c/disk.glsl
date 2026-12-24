#version 300 es
// Diagnostic shader of phase C.1, used by no image: the profile of the disk in single precision, two ways.
// One ring per pixel. Writes flux / greatest flux from the closed form (PT 15n) and from the table.
precision highp float;
precision highp int;
uniform highp sampler2D uRing;   // r, r_in, spin, scale
uniform highp sampler2D uRoots;  // slack, x1, x2, x3
uniform highp sampler2D uTable;  // one row per disk
uniform highp sampler2D uRow;    // row of the table
layout(location = 0) out vec4 outFlux; // closed form, table, r <= r_in, 0

float term(float p, float q, float s, float a, float x, float x0) {
  return abs(p) < 1e-6 ? 0.0 : 3.0 * (p - a) * (p - a) / (p * (p - q) * (p - s)) * log((x - p) / (x0 - p));
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 ring = texelFetch(uRing, at, 0), roots = texelFetch(uRoots, at, 0);
  float r = ring.x, inner = ring.y, a = ring.z, scale = ring.w;
  if (r <= inner) { outFlux = vec4(0.0, 0.0, 1.0, 0.0); return; }
  float x = sqrt(r), x0 = sqrt(inner);
  float w = x - x0 - 1.5 * a * log(x / x0) - term(roots.y, roots.z, roots.w, a, x, x0) - term(roots.z, roots.y, roots.w, a, x, x0) - term(roots.w, roots.y, roots.z, a, x, x0);
  float closed = scale * inner * inner * inner * w / (x * x * x * x * (x * x * x - 3.0 * x + 2.0 * a));
  float xi = sqrt(inner / r);
  int size = textureSize(uTable, 0).x;
  float place = xi * float(size - 1);
  int i = min(int(place), size - 2), row = int(texelFetch(uRow, at, 0).x);
  float T = mix(texelFetch(uTable, ivec2(i, row), 0).x, texelFetch(uTable, ivec2(i + 1, row), 0).x, place - float(i));
  // 1 - xi from the gap itself: r - r_in is exact next to the edge, xi is not.
  float gap = (r - inner) / (r * (1.0 + xi));
  float z = xi / x0, xi2 = xi * xi;
  outFlux = vec4(closed, scale * xi2 * xi2 * xi2 * gap * (0.5 * gap + roots.x * xi) * T / (1.0 + z * z * (2.0 * a * z - 3.0)), 0.0, 0.0);
}
