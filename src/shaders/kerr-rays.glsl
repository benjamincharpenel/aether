// Light around a rotating black hole, followed backwards from the camera. Single precision twin of
// physics/kerr/rays.ts and shadow.ts: changing one means changing the other. G = c = M = 1.
//
// Not a shader by itself: included, as it is, by kerr.frag.glsl, which draws, and by the shader that compares it
// with the reference rays (research/kerr/d). What is checked is what is drawn.
//
// Everything that is the same for all pixels comes from the processor, in double precision (rendering/kerrView.ts):
// next to an extreme spin, 1 - a alone has already lost half its digits here.
//
// The shader that includes this file must define crossing(), called at each passage through the plane of the disk,
// in order. It returns false when nothing behind can be seen any more.

uniform float uSpin;
uniform vec2 uHorizons;     // outer and inner horizon
uniform float uDragScale;   // a / (outer - inner)
uniform vec4 uPlace;        // observer: 1 / r, cos(theta), sin(theta), azimuth
uniform vec2 uFar;          // energy far away of light received with an energy of one: x + y * p_phi
uniform vec2 uAlong;        // p_phi / sin(theta) of the same light: x + y * p_phi
uniform vec2 uScales;       // sqrt(sigma), sqrt(sigma delta) / r^2
uniform vec2 uEnds;         // 1 / r where a falling ray stops, and where a leaving one does (0 for infinity)
uniform float uInnerEdge;   // 1 / r below which there is nothing left to cross
uniform float uStep;        // close to an angle, in radians
uniform int uBudget;

#define ESCAPED 0
#define CAPTURED 1
#define OUT_OF_BUDGET 2     // not followed to its end: nothing is known, neither captured nor escaped
#define NOT_FINITE 3
#define BAD_START 4
#define HIDDEN 5            // stopped by crossing()

struct Photon {
  float lambda, eta;        // constants of motion, over the energy
  float energy;             // measured by the observer
  float loss;               // digits lost to a vanishing energy
  float w, dw;              // 1 / r and its derivative, backwards, in Mino time
  vec3 n, dn;               // direction from the centre, dragging left out
};
// along: direction of the light within the plane, outwards and towards increasing phi. turn: angle travelled so
// far. fall: change of 1 / r per radian.
struct Hit { float r; float phi; float tilt; float path; vec2 along; float turn; float fall; int order; };
struct Ray { int fate; vec3 sky; int crossings; int steps; };

bool crossing(Hit hit, Photon photon);

// look: towards increasing phi, towards the upper pole, towards the hole.
Photon receive(vec3 look) {
  vec3 d = normalize(look);
  float pp = -d.x;
  float far = uFar.x + uFar.y * pp;
  float vPhi = (uAlong.x + uAlong.y * pp) / far, vTheta = uScales.x * d.y / far;
  float c = uPlace.y, s = uPlace.z;
  Photon p;
  p.lambda = s * vPhi;
  p.eta = vTheta * vTheta + c * c * (vPhi * vPhi - uSpin * uSpin);
  p.energy = 1.0 / far;
  p.loss = (abs(uFar.x) + abs(uFar.y * pp)) / abs(far);
  p.w = uPlace.x;
  p.dw = uScales.y * d.z / far;
  p.n = vec3(s, 0.0, c);
  p.dn = vec3(-vTheta * c, -vPhi, vTheta * s);
  return p;
}

// --- Which rays fall, without following them: shadow.ts ---

// Rounding of what is compared below, over the loss of the photon. Measured in single precision, and not deduced
// from the bound of shadow.ts: research/kerr/d/rounding.mjs.
#define ROUNDING 64.0 * 5.9604645e-8

// fate: ESCAPED, CAPTURED, or OUT_OF_BUDGET for undecided. gap: inward speed beyond what falling asks, on either side of
// the barrier. Positive when the ray falls, zero on the edge of the shadow, smooth everywhere. doubt: how well it is known.
struct Verdict { int fate; float margin; float gap; float doubt; };
#define NO_EDGE 1e9 // no barrier: no edge of the shadow anywhere near

Verdict verdict(Photon p) {
  float a = uSpin, k = (p.lambda - a) * (p.lambda - a) + p.eta;
  float A = a * a - p.lambda * p.lambda - p.eta, B = 3.0 * k, q = a * a * p.eta;
  float disc = B * B + 8.0 * q * A;
  int inwards = p.dw > 0.0 ? CAPTURED : ESCAPED;
  if (A >= 0.0 || !(disc > 0.0)) return Verdict(inwards, 1e9, NO_EDGE, 0.0);
  float slope = sqrt(disc), at = -2.0 * A / (B + slope);
  if (!(at > 0.0 && at * uHorizons.x < 1.0)) return Verdict(inwards, 1e9, NO_EDGE, 0.0);
  float d = p.w - at;
  float root = sqrt(max(0.0, at * slope + d * (2.0 * k - q * (4.0 * at + d))));
  float h = abs(d) * root, speed = abs(p.dw);
  float margin = abs(speed - h) * (speed + h);
  float unit = ROUNDING * p.loss, doubt = unit * (speed + h + (p.w + at) * root);
  int side = d < 0.0 ? ESCAPED : CAPTURED;
  float gap = p.dw + (d < 0.0 ? -h : h);
  if (speed < h - doubt) return Verdict(side, margin, gap, doubt);
  if (speed > h + doubt) return Verdict(inwards, margin, gap, doubt);
  bool towards = p.dw != 0.0 && d != 0.0 && (p.dw > 0.0) == (d < 0.0);
  if (!towards && abs(d) > unit * (p.w + at)) return Verdict(side, margin, gap, doubt);
  return Verdict(OUT_OF_BUDGET, margin, gap, doubt);
}

// --- Inside a step ---

float cubic(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return p0 * g * g * (1.0 + 2.0 * f) + p1 * f * f * (3.0 - 2.0 * f) + f * g * (d0 * g - d1 * f);
}
float cubicSlope(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return 6.0 * f * g * (p1 - p0) + d0 * g * (1.0 - 3.0 * f) + d1 * f * (3.0 * f - 2.0);
}
// One sign change at most: two passages through the plane are always more than pi / uStep steps apart.
float cubicRoot(float p0, float p1, float d0, float d1) {
  float before = p0 != 0.0 ? sign(p0) : sign(d0);
  float lo = 0.0, hi = 1.0, f = p0 != 0.0 ? p0 / (p0 - p1) : 0.5;
  for (int i = 0; i < 6; i++) {
    float v = cubic(p0, p1, d0, d1, f);
    if (sign(v) == before) lo = f; else hi = f;
    float next = f - v / cubicSlope(p0, p1, d0, d1, f);
    f = next >= lo && next <= hi ? next : 0.5 * (lo + hi);
  }
  return f;
}

// GLSL lets sin, cos and atan be wrong by some 5e-4, and a real card may be. These are good to about 1e-7
// (coefficients of the Cephes library, single precision), and used only at events.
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

struct State { float w, dw; vec3 n, dn; };

// Angle by which space carries the light over the fraction f of a step. The rate has a pole at the horizon. What
// goes with it is known: a / (r+ - r-) times the logarithm of 1 - w r+. It is taken out, and added back whole. The
// inner horizon stays close behind when the spin is high: five points there, three elsewhere.
float dragging(State p, State q, float h, float lambda, float f) {
  float a = uSpin;
  if (a == 0.0) return 0.0;
  bool near = max(p.w, q.w) * uHorizons.x >= 0.25;
  float sense = !near ? 0.0 : p.dw > 0.0 && q.dw > 0.0 ? 1.0 : p.dw < 0.0 && q.dw < 0.0 ? -1.0 : 0.0;
  int last = near ? 4 : 2;
  float total = 0.0, before = 1.0, after = 1.0;
  for (int i = 0; i <= last; i++) {
    float at = f * float(i) / float(last);
    float w = i == 0 ? p.w : cubic(p.w, q.w, h * p.dw, h * q.dw, at);
    float room = 1.0 - w * uHorizons.x;
    float rate = -a * w * (2.0 - a * lambda * w) / (room * (1.0 - w * uHorizons.y));
    if (sense != 0.0) rate += sense * uDragScale * uHorizons.x * cubicSlope(p.w, q.w, h * p.dw, h * q.dw, at) / (h * room);
    bool end = i == 0 || i == last;
    total += rate * (near ? (end ? 7.0 : i == 2 ? 12.0 : 32.0) / 90.0 : (end ? 1.0 : 4.0) / 6.0);
    if (i == 0) before = room;
    after = room;
  }
  return total * f * h + (sense == 0.0 ? 0.0 : sense * uDragScale * log(after / before));
}

Ray follow(Photon photon) {
  float a2 = uSpin * uSpin, K = photon.eta + photon.lambda * photon.lambda;
  vec3 c = vec3(a2 - K, 3.0 * ((photon.lambda - uSpin) * (photon.lambda - uSpin) + photon.eta), 2.0 * a2 * photon.eta);
  float h = uStep / sqrt(max(K, 0.0) + a2 + 1.0);
  #define FALL(W) ((W) * (c.x + (W) * (c.y - c.z * (W))))
  #define PULL(N) (vec3(0.0, 0.0, a2 * (N).z) - (K + 2.0 * a2 * (N).z * (N).z) * (N))
  State p = State(photon.w, photon.dw, photon.n, photon.dn);
  Ray ray = Ray(OUT_OF_BUDGET, vec3(0.0), 0, 0);
  if (p.w < uEnds.y || p.w > uEnds.x) { ray.fate = BAD_START; return ray; }
  float heading = p.dw != 0.0 ? p.dw : FALL(p.w);
  bool falls = verdict(photon).fate == CAPTURED;
  if (p.w == uEnds.x && heading > 0.0) { ray.fate = CAPTURED; return ray; }
  float chi = uPlace.w, path = 0.0;
  if (p.w == uEnds.y && heading < 0.0) {
    vec2 t = cosSin(chi);
    ray.fate = ESCAPED;
    ray.sky = normalize(vec3(t.x * p.n.x - t.y * p.n.y, t.y * p.n.x + t.x * p.n.y, p.n.z));
    return ray;
  }

  for (int i = 1; i <= 4000; i++) {
    if (i > uBudget) break;
    ray.steps = i;
    float v1 = FALL(p.w), w2 = p.dw + 0.5 * h * v1, v2 = FALL(p.w + 0.5 * h * p.dw);
    float w3 = p.dw + 0.5 * h * v2, v3 = FALL(p.w + 0.5 * h * w2), w4 = p.dw + h * v3, v4 = FALL(p.w + h * w3);
    vec3 m1 = PULL(p.n), na = p.n + 0.5 * h * p.dn, n2 = p.dn + 0.5 * h * m1, m2 = PULL(na);
    vec3 nb = p.n + 0.5 * h * n2, n3 = p.dn + 0.5 * h * m2, m3 = PULL(nb), nc = p.n + h * n3, n4 = p.dn + h * m3, m4 = PULL(nc);
    State q;
    q.w = p.w + h / 6.0 * (p.dw + 2.0 * w2 + 2.0 * w3 + w4);
    q.dw = p.dw + h / 6.0 * (v1 + 2.0 * v2 + 2.0 * v3 + v4);
    q.n = p.n + h / 6.0 * (p.dn + 2.0 * n2 + 2.0 * n3 + n4);
    q.dn = p.dn + h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
    if (isnan(q.w) || isinf(q.w) || isnan(q.n.x + q.n.y + q.n.z)) { ray.fate = NOT_FINITE; break; }

    // The end of the ray first, only to know where it is: what comes before it still counts.
    bool leaves = q.w <= uEnds.y && (p.w > uEnds.y || p.dw > 0.0), drops = q.w >= uEnds.x && (p.w < uEnds.x || p.dw < 0.0);
    float end = 1.0;
    if (leaves) end = cubicRoot(p.w - uEnds.y, q.w - uEnds.y, h * p.dw, h * q.dw);
    if (drops) end = cubicRoot(p.w - uEnds.x, q.w - uEnds.x, h * p.dw, h * q.dw);
    if (p.n.z * q.n.z < 0.0 || (q.n.z == 0.0 && p.n.z != 0.0)) {
      float f = q.n.z == 0.0 ? 1.0 : cubicRoot(p.n.z, q.n.z, h * p.dn.z, h * q.dn.z);
      if (f <= end) {
        float w = cubic(p.w, q.w, h * p.dw, h * q.dw, f), dw = cubicSlope(p.w, q.w, h * p.dw, h * q.dw, f) / h;
        vec2 at = vec2(cubic(p.n.x, q.n.x, h * p.dn.x, h * q.dn.x, f), cubic(p.n.y, q.n.y, h * p.dn.y, h * q.dn.y, f));
        vec3 v = mix(p.dn, q.dn, f) - vec3(at, 0.0) * dw / w;
        Hit hit = Hit(1.0 / w, azimuth(at) + chi + dragging(p, q, h, photon.lambda, f), abs(v.z) / length(v), path + f * distance(p.n / p.w, q.n / max(q.w, 1e-6)),
                      vec2(dot(at, v.xy), at.x * v.y - at.y * v.x) / max(length(at) * length(v.xy), 1e-12), (float(i - 1) + f) * uStep, dw * h / uStep, ray.crossings);
        ray.crossings++;
        if (!crossing(hit, photon)) { ray.fate = HIDDEN; break; }
      }
    }
    if (drops || (falls && q.dw > 0.0 && q.w > uInnerEdge)) { ray.fate = CAPTURED; break; }
    if (leaves) {
      vec3 at = vec3(cubic(p.n.x, q.n.x, h * p.dn.x, h * q.dn.x, end), cubic(p.n.y, q.n.y, h * p.dn.y, h * q.dn.y, end), cubic(p.n.z, q.n.z, h * p.dn.z, h * q.dn.z, end));
      vec2 t = cosSin(chi + dragging(p, q, h, photon.lambda, end));
      ray.fate = ESCAPED;
      ray.sky = normalize(vec3(t.x * at.x - t.y * at.y, t.y * at.x + t.x * at.y, at.z));
      break;
    }
    chi += dragging(p, q, h, photon.lambda, 1.0);
    path += distance(p.n / p.w, q.n / max(q.w, 1e-6));
    p = q;
  }
  return ray;
}
