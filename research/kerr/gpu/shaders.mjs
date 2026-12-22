/**
 * Fragment shaders of the experiment. Nothing here is imported by the application.
 *
 * `production` is src/shaders/blackhole.frag.glsl, untouched. The two Kerr versions keep its disk
 * drawing and replace only the light path, so that a difference of cost is a difference of method.
 * Lengths are in GM/c^2 inside the Kerr path and in r_s outside: r_s = 2 GM/c^2.
 * Axes: scene (x, y, z) = Boyer-Lindquist (Y, Z, X), a cyclic permutation, so orientation is kept.
 */

const KERR_UNIFORMS = `
uniform float uSpin;
uniform float uStep;        // radians per step
uniform vec2 uHole;         // horizon, prograde (or only) photon orbit, in GM/c^2
uniform sampler2D uFlux;    // (T / T_max) of the relativistic disk against rin / r
`;

/** Constants of the photon that arrives from \`dir\` (scene axes) at a zero-angular-momentum observer. */
const OBSERVER = `
struct Photon { float lam; float eta; float energy; vec3 n; vec3 dn; float w; float dw; };

Photon receive(vec3 dir) {
  float a = uSpin;
  vec3 pos = 2.0 * uCamera.zxy;
  vec3 look = dir.zxy;
  float r = length(pos);
  vec3 n = pos / r;
  float s = length(n.xy);
  float a2 = a * a, r2 = r * r;
  float sigma = r2 + a2 * n.z * n.z, delta = r2 - 2.0 * r + a2;
  float A = (r2 + a2) * (r2 + a2) - a2 * delta * s * s;
  vec3 east = s > 1e-5 ? vec3(-n.y, n.x, 0.0) / s : vec3(0.0, 1.0, 0.0);
  vec3 south = cross(east, n);
  // The photon travels against the line of sight.
  float pr = -dot(look, n), pt = -dot(look, south), pp = -dot(look, east);
  float over = sqrt(A / sigma) * pp;
  float omega = 2.0 * a * r / A;
  float energy = sqrt(sigma * delta / A) + omega * s * over;
  Photon p;
  p.energy = energy;
  p.lam = s * over / energy;
  float vp = over / energy, vt = sqrt(sigma) * pt / energy;
  p.eta = vt * vt + n.z * n.z * (vp * vp - a2);
  p.n = n;
  p.dn = -(vt * south + vp * east);
  p.w = 1.0 / r;
  p.dw = sqrt(sigma * delta) * pr / energy / r2;
  return p;
}
`;

const MINO = `
struct Ray { vec2 w; vec3 n; vec3 m; float chi; };

void advance(inout Ray y, float h, float a, float lam, float K, vec3 c) {
  float a2 = a * a;
  #define AW(w) ((w) * (c.x + (w) * (c.y - c.z * (w))))
  #define AN(n) (vec3(0.0, 0.0, a2 * (n).z) - (K + 2.0 * a2 * (n).z * (n).z) * (n))
  #define DRAG(w) ((w) * (2.0 - a * lam * (w)) / (1.0 - (w) * (2.0 - a2 * (w))))
  vec2 w1 = vec2(y.w.y, AW(y.w.x));
  vec3 n1 = y.m, m1 = AN(y.n);
  vec2 wa = y.w + 0.5 * h * w1;
  vec3 na = y.n + 0.5 * h * n1, n2 = y.m + 0.5 * h * m1;
  vec2 w2 = vec2(wa.y, AW(wa.x));
  vec3 m2 = AN(na);
  vec2 wb = y.w + 0.5 * h * w2;
  vec3 nb = y.n + 0.5 * h * n2, n3 = y.m + 0.5 * h * m2;
  vec2 w3 = vec2(wb.y, AW(wb.x));
  vec3 m3 = AN(nb);
  vec2 wc = y.w + h * w3;
  vec3 nc = y.n + h * n3, n4 = y.m + h * m3;
  vec2 w4 = vec2(wc.y, AW(wc.x));
  vec3 m4 = AN(nc);
  y.chi -= a * h / 6.0 * (DRAG(y.w.x) + 2.0 * DRAG(wa.x) + 2.0 * DRAG(wb.x) + DRAG(wc.x));
  y.w += h / 6.0 * (w1 + 2.0 * w2 + 2.0 * w3 + w4);
  y.n += h / 6.0 * (n1 + 2.0 * n2 + 2.0 * n3 + n4);
  y.m += h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
}

// Cubic through both ends of a step.
float cubic(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return p0 * g * g * (1.0 + 2.0 * f) + p1 * f * f * (3.0 - 2.0 * f) + f * g * (d0 * g - d1 * f);
}
float cubicRoot(float p0, float p1, float d0, float d1) {
  float f = p0 / (p0 - p1);
  for (int i = 0; i < 2; i++) {
    float g = 1.0 - f;
    float slope = 6.0 * f * g * (p1 - p0) + d0 * g * (1.0 - 3.0 * f) + d1 * f * (3.0 * f - 2.0);
    f = clamp(f - cubic(p0, p1, d0, d1, f) / slope, 0.0, 1.0);
  }
  return f;
}
vec3 turn(vec3 n, float chi) {
  float c = cos(chi), s = sin(chi);
  return vec3(c * n.x - s * n.y, s * n.x + c * n.y, n.z);
}
// State inside a step: radius and direction, dragging included.
vec4 inside(Ray p, Ray q, float h, float f) {
  float w = cubic(p.w.x, q.w.x, h * p.w.y, h * q.w.y, f);
  vec3 n = vec3(cubic(p.n.x, q.n.x, h * p.m.x, h * q.m.x, f), cubic(p.n.y, q.n.y, h * p.m.y, h * q.m.y, f), cubic(p.n.z, q.n.z, h * p.m.z, h * q.m.z, f));
  return vec4(normalize(turn(n, mix(p.chi, q.chi, f))), w);
}
`;

const SCHILD = `
struct Ray { vec3 x; vec3 p; };

float oblate(vec3 x, float a) {
  float b = dot(x, x) - a * a;
  return sqrt(0.5 * (b + sqrt(b * b + 4.0 * a * a * x.z * x.z)));
}
void slope(vec3 x, vec3 p, float a, out vec3 dx, out vec3 dp) {
  float a2 = a * a, r = oblate(x, a), r2 = r * r;
  float iq = 1.0 / (r2 * r2 + a2 * x.z * x.z), k = 1.0 / (r2 + a2), ir = 1.0 / r;
  float r3 = r2 * r, f = 2.0 * r3 * iq;
  vec3 l = vec3((r * x.xy + a * vec2(x.y, -x.x)) * k, x.z * ir);
  float m = 1.0 + dot(l, p);
  vec3 gr = r3 * iq * vec3(x.xy, x.z * (r2 + a2) / r2);
  float fr = 6.0 * r2 * iq - 8.0 * r3 * r3 * iq * iq;
  float fz = -4.0 * r3 * a2 * x.z * iq * iq;
  float mr = dot(x.xy, p.xy) * k - 2.0 * r * dot(l.xy, p.xy) * k - x.z * p.z * ir * ir;
  vec3 mx = vec3((r * p.xy + a * vec2(-p.y, p.x)) * k, p.z * ir);
  float g = f * m, h = 0.5 * m * m;
  dx = p - g * l;
  dp = (h * fr + g * mr) * gr + g * mx;
  dp.z += h * fz;
}
void advance(inout Ray y, float h, float a) {
  vec3 x1, p1, x2, p2, x3, p3, x4, p4;
  slope(y.x, y.p, a, x1, p1);
  slope(y.x + 0.5 * h * x1, y.p + 0.5 * h * p1, a, x2, p2);
  slope(y.x + 0.5 * h * x2, y.p + 0.5 * h * p2, a, x3, p3);
  slope(y.x + h * x3, y.p + h * p3, a, x4, p4);
  y.x += h / 6.0 * (x1 + 2.0 * x2 + 2.0 * x3 + x4);
  y.p += h / 6.0 * (p1 + 2.0 * p2 + 2.0 * p3 + p4);
}
`;

/** Accuracy: exit direction (rgb) and radius of the first equatorial crossing (a), in GM/c^2. */
export const accuracy = `#version 300 es
precision highp float;
uniform vec3 uCamera;
uniform vec3 uRight, uUp, uForward;
uniform vec2 uHalf;
uniform int uMaxSteps;
${KERR_UNIFORMS}
in vec2 vUv;
out vec4 outColor;
${OBSERVER}
${MINO}
void main() {
  vec2 q = (vUv * 2.0 - 1.0) * uHalf;
  Photon ph = receive(normalize(uForward + q.x * uRight + q.y * uUp));
  float a = uSpin, K = ph.eta + ph.lam * ph.lam;
  vec3 c = vec3(a * a - K, 3.0 * ((ph.lam - a) * (ph.lam - a) + ph.eta), 2.0 * a * a * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a * a + 1.0);
  Ray y = Ray(vec2(ph.w, ph.dw), ph.n, ph.dn, 0.0);
  float first = -1.0;
  outColor = vec4(0.0, 0.0, 0.0, -2.0);
  for (int i = 0; i < 400; i++) {
    if (i >= uMaxSteps) break;
    Ray o = y;
    advance(y, h, a, ph.lam, K, c);
    if (first < 0.0 && o.n.z * y.n.z < 0.0 && y.w.x > 0.0 && y.w.x * uHole.x < 1.0) {
      first = 1.0 / inside(o, y, h, cubicRoot(o.n.z, y.n.z, h * o.m.z, h * y.m.z)).w;
    }
    if (y.w.x * uHole.x >= 1.0) { outColor = vec4(0.0, 0.0, 0.0, first); break; }
    if (y.w.x <= 0.0) {
      vec4 e = inside(o, y, h, cubicRoot(o.w.x, y.w.x, h * o.w.y, h * y.w.y));
      outColor = vec4(e.xyz, first);
      break;
    }
  }
}`;

const between = (s, from, to) => s.slice(s.indexOf(from), s.indexOf(to));

/** Splits crossDisk so that the crossing point comes from the integrator, and Kerr replaces the shifts. */
function kerrDisk(source) {
  let disk = between(source, '// Adds the light of the disk', '// Thin reference circles');
  const swap = (from, to) => {
    if (!disk.includes(from)) throw new Error('the production shader changed: ' + from);
    disk = disk.replace(from, to);
  };
  swap('float photonL, float path, float lapseObserver,', 'vec3 hit, float lam, float path, float gain,');
  swap('  float t = abs(dy) > 1e-6 ? clamp(-p0.y / dy, -1.5, 2.5) : 0.5;\n  vec3 p = mix(p0, p1, t);', '  float t = 0.5;\n  vec3 p = hit;');
  swap('float omega = sqrt(0.5 / (r * r * r));', 'float M = 2.0 * r, omegaM = 1.0 / (M * sqrt(M) + uSpin), omega = 2.0 * omegaM;');
  swap(between(disk, '  float gravity =', '  float x = uRin / r;'), `  // u^t of a circular orbit, Bardeen et al. 1972, from 2.12-2.16.
  float q = sqrt(1.0 / M), ut = (1.0 + uSpin * q * q * q) / sqrt(1.0 - 3.0 * q * q + 2.0 * uSpin * q * q * q);
  float g = gain / (ut * (1.0 - omegaM * lam));\n`);
  swap(between(disk, '  float profile =', '  float relative'), '  float profile = texture(uFlux, vec2(x, 0.5)).r;\n');
  return disk;
}

const HEAD = (source) => source.slice(0, source.indexOf('// Adds the light of the disk')).replace('precision highp samplerCube;', `precision highp samplerCube;${KERR_UNIFORMS}`);
const MAIN = (source) => source.slice(source.indexOf('vec3 cameraRay('))
  .replace(/ {2}\/\/ The photon ring is thinner[\s\S]*?(?= {2}\/\/ Explicit gradients)/, '');
const GRID = (source) => between(source, 'float gridLine(', '// Follows the light received');

export function kerrMino(source) {
  return `${HEAD(source)}${kerrDisk(source)}${GRID(source)}${OBSERVER}${MINO}
Light trace(vec3 dir) {
  Photon ph = receive(dir);
  float a = uSpin, K = ph.eta + ph.lam * ph.lam;
  vec3 c = vec3(a * a - K, 3.0 * ((ph.lam - a) * (ph.lam - a) + ph.eta), 2.0 * a * a * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a * a + 1.0);
  Ray y = Ray(vec2(ph.w, ph.dw), ph.n, ph.dn, 0.0);
  float gain = 1.0 / ph.energy, trans = 1.0, path = 0.0;
  vec3 color = vec3(0.0);
  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps) break;
    Ray o = y;
    advance(y, h, a, ph.lam, K, c);
    if (y.w.x <= 0.0) {
      vec4 e = inside(o, y, h, cubicRoot(o.w.x, y.w.x, h * o.w.y, h * y.w.y));
      return Light(color, trans, e.yzx);
    }
    // Below the innermost photon orbit, a ray going in never comes back.
    if (y.w.x * uHole.y > 1.0 && y.w.y > 0.0) break;
    // The layer is crossed once, along the tangent at the crossing: its thickness never depends on the step.
    if (o.n.z * y.n.z < 0.0) {
      float f = cubicRoot(o.n.z, y.n.z, h * o.m.z, h * y.m.z);
      vec4 e = inside(o, y, h, f), before = inside(o, y, h, f - 0.02), after = inside(o, y, h, f + 0.02);
      vec3 hit = e.yzx * 0.5 / e.w;
      float r = length(hit);
      if (r > uRin && r < uRout) {
        vec3 along = normalize(after.yzx / after.w - before.yzx / before.w);
        vec3 half_ = along * min(5.0 * uThickness * r / max(abs(along.y), 1e-3), 0.5 * r);
        path = distance(uCamera, hit);
        crossDisk(hit - half_, hit + half_, 0.0, hit, ph.lam, path, gain, color, trans);
        if (trans < 0.004) break;
      }
    }
  }
  return Light(color, 0.0, vec3(0.0, 1.0, 0.0));
}
${MAIN(source)}`;
}

export function kerrSchild(source) {
  return `${HEAD(source)}${kerrDisk(source)}${GRID(source)}${OBSERVER}${SCHILD}
Light trace(vec3 dir) {
  Photon ph = receive(dir);
  // Time-reversed photon in a hole of opposite spin: regular at the horizon.
  float a = -uSpin, lam = -ph.lam, r = 1.0 / ph.w, delta = r * r - 2.0 * r + a * a;
  float s = max(length(ph.n.xy), 1e-4);
  vec3 n = ph.n, east = vec3(-n.y, n.x, 0.0) / s, south = cross(east, n);
  float pr = (2.0 * r - a * lam - ph.dw * r * r) / delta, pth = dot(ph.dn, south);
  // Gradient basis of (r, theta, phi) in the oblate coordinates.
  vec3 x = vec3(r * n.x - a * n.y, r * n.y + a * n.x, r * n.z);
  vec3 er = n, et = vec3(x.xy * n.z / s, -r * s), ep = vec3(-x.y, x.x, 0.0);
  float det = dot(er, cross(et, ep));
  vec3 p = (pr * cross(et, ep) + pth * cross(ep, er) + lam * cross(er, et)) / det;
  Ray y = Ray(x, p);
  float gain = 1.0 / ph.energy, trans = 1.0, far = max(4.0 * uRout, r * 1.2), path = 0.0;
  vec3 color = vec3(0.0), p0 = 0.5 * x.yzx;
  for (int i = 0; i < MAX_STEPS; i++) {
    if (i >= uMaxSteps) break;
    float rr = oblate(y.x, a);
    advance(y, uStep * rr, a);
    float now = oblate(y.x, a);
    if (now > far && now > rr) return Light(color, trans, normalize(y.p).yzx);
    if (now < uHole.y && now < rr) break;
    vec3 p1 = 0.5 * y.x.yzx;
    if (min(rr, now) < 2.0 * uRout) {
      path = distance(uCamera, p1);
      float dy = p1.y - p0.y;
      vec3 hit = p0.y * p1.y < 0.0 ? mix(p0, p1, -p0.y / dy) : 0.5 * (p0 + p1);
      crossDisk(p0, p1, 0.0, hit, ph.lam, path, gain, color, trans);
      if (trans < 0.004) break;
    }
    p0 = p1;
  }
  return Light(color, 0.0, vec3(0.0, 1.0, 0.0));
}
${MAIN(source)}`;
}

/** The present shader, with or without the extra rays near the photon ring. */
export const production = (source, ring = true) => (ring ? source : source.replace('uLensing > 0.5 && critical <', 'false && critical <'));
