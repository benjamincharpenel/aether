#version 300 es
// Diagnostic shader of phase B: rays.ts and observer.ts, line for line, in single precision.
// Not used by the application. Reads one ray per pixel, writes where it goes. G = c = M = 1.
precision highp float;
precision highp int;

uniform highp sampler2D uPlace; // spin, r, cos(theta), sin(theta)
uniform highp sampler2D uLook;  // right, up, forward, frame (0 static, 1 zamo)
uniform float uStep;
uniform float uUntil;           // radius of the sphere where leaving rays stop, 0 for infinity
uniform float uStop;            // radius where falling rays stop, 0 for just above the horizon
uniform int uMaxSteps;

layout(location = 0) out vec4 outSky;    // direction, fate: 0 escaped, 1 captured, 2 budget, 3 not finite, 4 invalid start
layout(location = 1) out vec4 outFirst;  // r and phi of the first two crossings of the plane
// Only the first three crossings have their coordinates kept; the count goes on beyond them.
layout(location = 2) out vec4 outThird;  // r and phi of the third, number of ALL crossings, steps

struct Photon { float lambda; float eta; float energy; float w; float dw; vec3 n; vec3 dn; };

Photon photonFrom(vec4 at, vec4 look) {
  float a = at.x, r = at.y, c = at.z, s = at.w;
  float a2 = a * a, r2 = r * r;
  float sigma = r2 + a2 * c * c, delta = r2 - 2.0 * r + a2;
  float bigA = (r2 + a2) * (r2 + a2) - a2 * delta * (1.0 - c * c);
  float omega = 2.0 * a * r / bigA;
  float beta = look.w > 0.5 ? 0.0 : -omega * s * bigA / (sigma * sqrt(delta));
  vec3 d = normalize(look.xyz);
  float pr = d.z, pt = d.y, pp = -d.x;
  float g = 1.0 / sqrt(1.0 - beta * beta);
  float energy = g * (1.0 + beta * pp);
  float along = sqrt(bigA / sigma) * g * (pp + beta);
  float far = sqrt(sigma * delta / bigA) * energy + omega * s * along;
  float vPhi = along / far, vTheta = sqrt(sigma) * pt / far;
  Photon p;
  p.lambda = s * vPhi;
  p.eta = vTheta * vTheta + c * c * (vPhi * vPhi - a2);
  p.energy = 1.0 / far;
  p.w = 1.0 / r;
  p.dw = sqrt(sigma * delta) * pr / far / r2;
  p.n = vec3(s, 0.0, c);
  p.dn = vec3(-vTheta * c, -vPhi, vTheta * s);
  return p;
}

float cubic(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return p0 * g * g * (1.0 + 2.0 * f) + p1 * f * f * (3.0 - 2.0 * f) + f * g * (d0 * g - d1 * f);
}
// One sign change at most: two crossings of the plane are always more than pi / uStep steps apart.
float root(float p0, float p1, float d0, float d1) {
  // A step can start on zero, when the ray starts on a boundary: the derivative gives the side.
  float before = p0 != 0.0 ? sign(p0) : sign(d0);
  float lo = 0.0, hi = 1.0, f = p0 != 0.0 ? p0 / (p0 - p1) : 0.5;
  for (int i = 0; i < 6; i++) {
    float v = cubic(p0, p1, d0, d1, f);
    if (sign(v) == before) lo = f; else hi = f;
    float g = 1.0 - f;
    float slope = 6.0 * f * g * (p1 - p0) + d0 * g * (1.0 - 3.0 * f) + d1 * f * (3.0 * f - 2.0);
    float next = f - v / slope;
    f = next >= lo && next <= hi ? next : 0.5 * (lo + hi); // on the solution, next is a bound itself
  }
  return f;
}

// The GLSL specification lets sin, cos and atan be wrong by some 5e-4, and the software renderer used here
// is, enough to matter. What real cards do was not measured. These are good to about 1e-7 (coefficients of
// the Cephes library, single precision), and used only at events.
vec2 cosSin(float x) {
  float k = floor(x * 0.63661977 + 0.5);
  float y = (x - k * 1.5707964) + k * 4.3711388e-8;
  float z = y * y;
  float s = y + y * z * (-1.6666654611e-1 + z * (8.3321608736e-3 - z * 1.9515295891e-4));
  float c = 1.0 - 0.5 * z + z * z * (4.166664568298827e-2 + z * (-1.388731625493765e-3 + z * 2.443315711809948e-5));
  int q = int(k) & 3;
  return q == 0 ? vec2(c, s) : q == 1 ? vec2(-s, c) : q == 2 ? vec2(-c, -s) : vec2(s, -c);
}
float azimuth(vec2 v) {
  vec2 m = abs(v);
  float t = min(m.x, m.y) / max(m.x, m.y), base = 0.0;
  if (t > 0.41421356) { t = (t - 1.0) / (t + 1.0); base = 0.78539816; }
  float z = t * t;
  float f = base + t + t * z * (-3.33329491539e-1 + z * (1.99777106478e-1 + z * (-1.38776856032e-1 + z * 8.05374449538e-2)));
  if (m.y > m.x) f = 1.5707963 - f;
  if (v.x < 0.0) f = 3.1415927 - f;
  return v.y < 0.0 ? -f : f;
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 at = texelFetch(uPlace, px, 0);
  Photon ph = photonFrom(at, texelFetch(uLook, px, 0));
  float a = at.x, a2 = a * a, K = ph.eta + ph.lambda * ph.lambda;
  vec3 c = vec3(a2 - K, 3.0 * ((ph.lambda - a) * (ph.lambda - a) + ph.eta), 2.0 * a2 * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a2 + 1.0);
  // The same division as photonFrom: a ray that starts on a boundary starts exactly on it.
  float wIn = uStop > 0.0 ? 1.0 / uStop : 1.0 / ((1.0 + sqrt(1.0 - a2)) * 1.001);
  float wOut = uUntil > 0.0 ? 1.0 / uUntil : 0.0;
  float w = ph.w, dw = ph.dw, chi = 0.0;
  vec3 n = ph.n, dn = ph.dn;
  vec4 first = vec4(0.0);
  vec2 third = vec2(0.0);
  int count = 0, steps = 0;
  outSky = vec4(0.0, 0.0, 0.0, 2.0);

  #define FALL(W) ((W) * (c.x + (W) * (c.y - c.z * (W))))
  #define PULL(N) (vec3(0.0, 0.0, a2 * (N).z) - (K + 2.0 * a2 * (N).z * (N).z) * (N))
  #define DRAG(W) (-a * (W) * (2.0 - a * ph.lambda * (W)) / (1.0 - (W) * (2.0 - a2 * (W))))
  outFirst = first;
  outThird = vec4(0.0);
  if (w < wOut || w > wIn) { outSky.w = 4.0; return; }
  float heading = dw != 0.0 ? dw : FALL(w);
  if (w == wOut && heading < 0.0) { outSky = vec4(normalize(n), 0.0); return; }
  if (w == wIn && heading > 0.0) { outSky.w = 1.0; return; }

  #define W_AT(F) cubic(w, w9, h * dw, h * dw9, F)
  #define CHI_AT(F) (chi + (F) * h / 6.0 * (DRAG(w) + 4.0 * DRAG(W_AT(0.5 * (F))) + DRAG(W_AT(F))))

  for (int i = 1; i <= 4000; i++) {
    if (i > uMaxSteps) break;
    steps = i;
    float v1 = FALL(w), w2 = dw + 0.5 * h * v1, v2 = FALL(w + 0.5 * h * dw);
    float w3 = dw + 0.5 * h * v2, v3 = FALL(w + 0.5 * h * w2), w4 = dw + h * v3, v4 = FALL(w + h * w3);
    vec3 m1 = PULL(n), na = n + 0.5 * h * dn, n2 = dn + 0.5 * h * m1, m2 = PULL(na);
    vec3 nb = n + 0.5 * h * n2, n3 = dn + 0.5 * h * m2, m3 = PULL(nb), nc = n + h * n3, n4 = dn + h * m3, m4 = PULL(nc);
    float w9 = w + h / 6.0 * (dw + 2.0 * w2 + 2.0 * w3 + w4), dw9 = dw + h / 6.0 * (v1 + 2.0 * v2 + 2.0 * v3 + v4);
    vec3 n9 = n + h / 6.0 * (dn + 2.0 * n2 + 2.0 * n3 + n4), dn9 = dn + h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
    if (isnan(w9) || isinf(w9) || isnan(n9.x + n9.y + n9.z)) { outSky.w = 3.0; break; }

    // The end of the ray first, only to know where it is: what comes before it still counts.
    bool leaves = w9 <= wOut && (w > wOut || dw > 0.0), falls = w9 >= wIn && (w < wIn || dw < 0.0);
    float end = 1.0;
    if (leaves) end = root(w - wOut, w9 - wOut, h * dw, h * dw9);
    if (falls) end = root(w - wIn, w9 - wIn, h * dw, h * dw9);
    if (n.z * n9.z < 0.0 || (n9.z == 0.0 && n.z != 0.0)) {
      float f = n9.z == 0.0 ? 1.0 : root(n.z, n9.z, h * dn.z, h * dn9.z);
      if (f <= end) {
        vec2 q = vec2(cubic(n.x, n9.x, h * dn.x, h * dn9.x, f), cubic(n.y, n9.y, h * dn.y, h * dn9.y, f));
        float phi = azimuth(q) + CHI_AT(f);
        vec2 hit = vec2(1.0 / W_AT(f), phi);
        if (count == 0) first.xy = hit;
        else if (count == 1) first.zw = hit;
        else if (count == 2) third = hit;
        count++;
      }
    }
    if (falls) { outSky.w = 1.0; break; }
    if (leaves) {
      vec3 q = vec3(cubic(n.x, n9.x, h * dn.x, h * dn9.x, end), cubic(n.y, n9.y, h * dn.y, h * dn9.y, end), cubic(n.z, n9.z, h * dn.z, h * dn9.z, end));
      vec2 t = cosSin(CHI_AT(end));
      outSky = vec4(normalize(vec3(t.x * q.x - t.y * q.y, t.y * q.x + t.x * q.y, q.z)), 0.0);
      break;
    }
    chi = CHI_AT(1.0);
    w = w9; dw = dw9; n = n9; dn = dn9;
  }
  outFirst = first;
  outThird = vec4(third, float(count), float(steps));
}
