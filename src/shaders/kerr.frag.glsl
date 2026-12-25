// Black hole, at rest or rotating, with a thin accretion disk: one light path per pixel. The engine of the application.
// blackhole.frag.glsl draws while this one is made ready, and when a card refuses it.
//
// EXACT IN THE MODEL  light paths (Kerr null geodesics, RK4 in Mino time), direction and energy of the light for an
//                     observer at rest, frequency shift and flux of a thin relativistic disk without torque.
// APPROXIMATE         the disk is crossed at one point, in its plane; its opacity is a setting.
// ARTISTIC            texture, brightness scale and displayed temperature: those of blackhole.frag.glsl.
//
// Put together by rendering/kerrShader.ts, which replaces the lines that start with //@.
precision highp float;
precision highp int;
precision highp samplerCube;

#define PI 3.14159265359
#define RADIAL_SCALE 1.9 // as in blackhole.frag.glsl
#define BAND 16.0        // pixels on each side of the edge of the shadow that receive more than one ray
// What is written out. TRUST paints what the calculation knows over a grey picture, for the eye. REPORT writes the same
// states as numbers, for whoever counts: no colour, no gain, nothing that a treatment of the picture could change.
// MEASURE writes the light itself, before any gain, and in the fourth number the states of the very rays it is made of.
#define PICTURE 0
#define TRUST 1
#define REPORT 2
#define MEASURE 3
#define LOST 0.05        // beyond this share of its weight without an answer, a pixel has none
#define WATCHED 0.03     // from this share on, a pixel that has one is pointed out by the diagnostics
#define REACH 1.0        // pixels over which the light of a point near the edge is spread

uniform samplerCube uSky;
uniform sampler2D uNoise;
uniform sampler2D uBlackbody;
uniform mat4 uInverseProjection;
uniform mat4 uCameraWorld;
uniform mat3 uSkyRotation;
uniform mat3 uLookAxes;       // from the axes of the scene to those of the observer: right, up, forward
uniform float uPixelAngle;
uniform float uTime;
uniform float uDisk;
uniform float uRout;          // in r_s, like everything artistic
uniform float uOpticalDepth;
uniform float uTemperature;
uniform float uContrast;
uniform float uDiskGain;
uniform float uSkyGain;
uniform float uGrid;
uniform float uDoppler;
uniform float uRedshift;
uniform vec2 uGuides;         // last stable orbit; circular orbits of light and static limit
uniform vec4 uOrbits;         // their radii in r_s: stable orbit, light with the disk, light against it, static limit
uniform float uScale;         // mass that bends the light, over that of the hole: 0 for straight light, 1 for relativity
uniform float uClock;         // energy an observer at rest here measures, for light of energy one far away
uniform float uOpacity;       // below 1 only while this engine takes over from the other one
uniform float uGain;          // exposure of the camera; 1 unless it adapts (rendering/brightness.ts)
uniform float uCompression;   // of the flux of the disk; 1 for the computed one
uniform int uSamples;         // across the edge of the shadow; 0 for one ray per pixel everywhere
uniform int uShow;            // PICTURE, TRUST, REPORT or MEASURE

in vec2 vUv;
out vec4 outColor;

//@rays
//@gas
//@shared blackbody diskPattern gridLine cameraRay

vec3 light = vec3(0.0);
float behind = 1.0; // what is left of the light behind the disk
float squeeze = 0.0; // logarithm of the distance to the edge of the shadow that one ray stands for

// Light sent by the gas at one point of the plane, and the share of what is behind that it stops.
vec4 gas(float r, float phi, float lod, float tilt, Photon photon) {
  // The gas in GM/c^2; its texture in Schwarzschild radii, as on the disk of today.
  float uRin = 0.5 * uKerrDisk.x;
  if (r <= uRin || r >= uRout) return vec4(0.0);
  float q = inversesqrt(2.0 * r), q3 = q * q * q;
  float omega = 2.0 * q3 / (1.0 + uSpin * q3);
  //@lines vec4 n = diskPattern .. float density
  float tau = uOpticalDepth * density * uDisk / max(tilt, 0.02);
  if (tau < 1e-4) return vec4(0.0);

  float flux = kerrDiskFlux(2.0 * r), g = frequencyRatio(2.0 * r, photon);
  if (uRedshift < 1.0 || uDoppler < 1.0) {
    vec2 parts = frequencyParts(2.0 * r, photon);
    g = mix(1.0, parts.x, uRedshift) * mix(1.0, parts.y, uDoppler);
  }
  // ARTISTIC, and nothing at all when it is 1: contrast between one ring and another. Shifts are left alone.
  if (uCompression != 1.0) flux = pow(flux, uCompression);
  float relative = g * sqrt(sqrt(flux));
  float r2 = relative * relative;
  //@lines vec3 source .. vec3 source
  float absorbed = 1.0 - exp(-tau);
  return vec4(absorbed * source, absorbed);
}

// Radius, in r_s, and azimuth where the ray of the pixel first meets the plane of the disk.
const float NOWHERE = 1e6;
vec2 landed;

// Circles of the plane of the disk, seen through the lens like it, on that first crossing only: farther images would
// clutter the picture.
vec3 guides(float r, float phi, float width) {
  vec4 line = 1.0 - smoothstep(0.4, 1.3, abs(r - uOrbits) / width);
  float dash = step(0.5, fract(phi * 24.0 / (2.0 * PI))), dot = step(0.7, fract(phi * 72.0 / (2.0 * PI)));
  // The static limit parts from the horizon with rotation, and is shown with it.
  float rotating = smoothstep(0.0, 0.05, abs(uSpin));
  return vec3(0.57, 0.79, 1.0) * 0.9 * (line.x * uGuides.x + uGuides.y * (max(line.y, line.z) * dash + 0.7 * line.w * dot * rotating));
}

bool crossing(Hit hit, Photon photon) {
  if (uScale != 1.0) {
    // Light was followed around a smaller hole, seen from proportionally farther: back to the size of this one.
    hit.r *= uScale;
    hit.path *= uScale;
    photon.lambda *= uScale;
    photon.energy = uClock;
  }
  float r = 0.5 * hit.r, phi = 0.5 * PI - hit.phi; // azimuth of the scene, which turns the other way
  float footprint = uPixelAngle * 0.5 * hit.path / max(hit.tilt, 0.18);
  if (hit.order == 0) landed = vec2(r, phi);
  // One ray stands for a strip of the disk, that it would be wrong to judge by its middle alone.
  // Seen at a grazing angle, the strip runs along the light, from the gas to the void beyond its rim. No farther than
  // half the radius: beyond, it no longer says where the light would land.
  float strip = min(uPixelAngle * 0.5 * hit.path / (max(hit.tilt, 0.02) * r), 0.5);
  // Light that has gone around the hole lands one radian further each time its distance to the edge is divided by e:
  // the strip then runs over the radius, and its length is known in 1 / r, which may reach zero.
  float drawn = squeeze * smoothstep(1.6, 2.4, hit.turn) * abs(hit.fall) * hit.r;
  int count = uSamples == 0 ? 1 : int(clamp(ceil(max(strip, drawn) / 0.06), 1.0, 10.0));
  bool around = drawn > strip;
  if (around && count > 1) footprint = max(footprint, 2.0 * r * min(drawn, 1.0) / float(count));
  float lod = max(log2(footprint / r * RADIAL_SCALE * 512.0) - 0.7, 0.0);
  vec4 sum = vec4(0.0);
  float total = 0.0;
  for (int i = 0; i < count; i++) {
    float s = (2.0 * float(i) + 1.0) / float(count) - 1.0, weight = 1.0 - abs(s);
    total += weight;
    if (count == 1) sum += weight * gas(r, phi, lod, hit.tilt, photon);
    else if (around) { if (1.0 + s * drawn > 1e-3) sum += weight * gas(r / (1.0 + s * drawn), phi, lod, hit.tilt, photon); }
    else {
      vec2 at = r * (vec2(1.0, 0.0) + s * strip * hit.along);
      sum += weight * gas(length(at), phi - azimuth(at), lod, hit.tilt, photon);
    }
  }
  sum /= total;
  light += behind * sum.rgb;
  behind *= 1.0 - sum.a;
  return behind >= 0.004;
}

struct Edge { float at; vec2 across; float doubt; int fate; }; // in pixels: signed distance, unit normal, uncertainty

// Where the edge of the shadow is, seen from this pixel. Around it the light turns once more each time the distance
// is divided by some twenty: no other place of the picture holds so much in so little.
Edge edgeNear(vec2 px) {
  Verdict here = verdict(receive(uLookAxes * cameraRay(vUv)));
  if (here.gap == NO_EDGE) return Edge(NO_EDGE, vec2(0.0), 0.0, here.fate);
  float x = verdict(receive(uLookAxes * cameraRay(vUv + vec2(px.x, 0.0)))).gap;
  float y = verdict(receive(uLookAxes * cameraRay(vUv + vec2(0.0, px.y)))).gap;
  if (x == NO_EDGE || y == NO_EDGE) return Edge(NO_EDGE, vec2(0.0), 0.0, here.fate);
  vec2 slope = vec2(x, y) - here.gap;
  float size = max(length(slope), 1e-12);
  return Edge(here.gap / size, slope / size, here.doubt / size, here.fate);
}

// Light of the pixel across the edge. Samples lie on its normal, and closer and closer together towards it: evenly
// spaced in the square root of the distance, and weighted by what they stand for. A ring a hundredth of a pixel wide
// then counts for a hundredth, whatever its place in the pixel: it does not blink when it moves. The weight falls
// to nothing one pixel away, so that a thin line passes from a pixel to the next without a step.
// A ray without an answer is left out of the mean, and the weight it had is told.
vec3 acrossEdge(Edge edge, vec2 px, vec3 dx, vec3 dy, out float share) {
  vec3 color = vec3(0.0), before = vec3(0.0);
  float total = 0.0, lost = 0.0;
  float from = edge.at - REACH, to = edge.at + REACH;
  from = sign(from) * sqrt(abs(from));
  to = sign(to) * sqrt(abs(to));
  // The farther from the edge, the less there is to resolve.
  int count = max(2, int(ceil(float(uSamples) * min(1.0, 2.0 / abs(edge.at)))));
  bool seen = false;
  for (int i = 0; i < count; i++) {
    float t = mix(from, to, (float(i) + 0.5) / float(count));
    float away = t * abs(t) - edge.at;
    float weight = abs(t) * max(0.0, 1.0 - abs(away) / REACH);
    light = vec3(0.0);
    behind = 1.0;
    squeeze = min(1.0, 2.0 * (to - from) / float(count) / max(abs(t), 1e-6));
    Ray ray = follow(receive(uLookAxes * cameraRay(vUv + edge.across * away * px)));
    if (ray.fate != ESCAPED && ray.fate != CAPTURED && ray.fate != HIDDEN) { lost += weight; seen = false; continue; }
    total += weight;
    color += weight * light;
    vec3 dir = uSkyRotation * ray.sky.yzx;
    if (ray.fate == ESCAPED) {
      // The sky between two samples, which is what one of them stands for.
      vec3 step = seen ? dir - before : vec3(0.0);
      bool near = abs(edge.at) < 2.0;
      color += weight * behind * textureGrad(uSky, dir, near ? step : dx, near ? vec3(0.0) : dy).rgb * uSkyGain;
      before = dir;
    }
    seen = ray.fate == ESCAPED;
  }
  share = lost / (total + lost);
  return color / max(total, 1e-6);
}

void main() {
  vec2 px = vec2(dFdx(vUv.x), dFdy(vUv.y));
  Edge edge = Edge(NO_EDGE, vec2(0.0), 0.0, OUT_OF_BUDGET);
  // With a smaller hole, the black disk at its centre no longer is a shadow, and has no such edge.
  if (uSamples > 0 && uScale == 1.0) edge = edgeNear(px);
  squeeze = min(1.0, 1.0 / max(abs(edge.at), 1e-6));
  landed = vec2(NOWHERE, 0.0);
  Ray ray = follow(receive(uLookAxes * cameraRay(vUv)));
  // As wide as a pixel once bent by the hole. Next to rays that land nowhere, that width has no meaning.
  float across = length(vec2(dFdx(landed.x), dFdy(landed.x)));
  vec3 marks = across < 0.2 * landed.x ? guides(landed.x, landed.y, across) : vec3(0.0);
  bool known = ray.fate == ESCAPED || ray.fate == CAPTURED || ray.fate == HIDDEN;
  // Explicit gradients, computed for every pixel: they grow where the lens compresses the sky.
  vec3 skyDir = uSkyRotation * ray.sky.yzx;
  vec3 dx = dFdx(skyDir), dy = dFdy(skyDir);
  float lon = degrees(atan(skyDir.y, skyDir.x));
  float lat = degrees(asin(clamp(skyDir.z, -1.0, 1.0)));
  float grid = max(gridLine(lat, 15.0), abs(lat) < 75.5 ? gridLine(lon, 15.0) : 0.0);
  vec3 color = light;
  if (ray.fate == ESCAPED) color += behind * (textureGrad(uSky, skyDir, dx, dy).rgb * uSkyGain + vec3(0.25, 0.45, 0.70) * grid * uGrid);
  // Behind an opaque part of the disk, met before the light has turned, there is nothing to smooth.
  bool covered = ray.fate == HIDDEN && float(ray.steps) * uStep < 1.6;
  bool smoothed = abs(edge.at) < BAND && !covered;
  // Weight, in this pixel, of the rays that found no answer.
  float lost = known ? 0.0 : 1.0;
  if (smoothed) color = acrossEdge(edge, px, dx, dy, lost);
  // A pixel is whole, partial or unknown. Partial is not whole: it is counted apart, and watched from 3 % on.
  bool unknown = lost > LOST, partial = lost > 0.0 && !unknown, watched = lost >= WATCHED;
  bool decided = edge.fate == ESCAPED || edge.fate == CAPTURED, followed = ray.fate == ESCAPED || ray.fate == CAPTURED;
  bool wrongSide = edge.at != NO_EDGE && abs(edge.at) > edge.doubt && (edge.at > 0.0) != (ray.fate == CAPTURED);
  bool contradicted = followed && ((decided && edge.fate != ray.fate) || wrongSide);
  bool undecided = abs(edge.at) < 0.71 + edge.doubt;
  color += marks;
  int flags = int(unknown) + 2 * int(contradicted) + 4 * int(undecided) + 8 * int(smoothed) + 16 * int(partial) + 32 * int(watched);
  if (uShow == REPORT) {
    outColor = vec4(float(flags), lost, clamp(edge.at, -1e4, 1e4), edge.doubt);
    return;
  }
  if (uShow == MEASURE) {
    outColor = vec4(color, float(flags));
    return;
  }
  color *= uGain;
  if (uShow == TRUST) {
    // Strongest last.
    color = vec3(0.35 * dot(color, vec3(0.2126, 0.7152, 0.0722)));
    if (smoothed) color += vec3(0.0, 0.03, 0.10);
    // The strip where the verdict declines to answer, seven decades of its width in pixels, up to a whole one.
    if (undecided) color = vec3(1.0, 0.45, 0.0) * mix(0.25, 2.0, clamp(log(max(edge.doubt, 1e-7)) / log(1e7) + 1.0, 0.0, 1.0));
    if (partial) color = vec3(0.5, 0.0, 1.0) * (watched ? 3.0 : 1.0);
    if (contradicted) color = vec3(4.0, 0.0, 0.0);
  }
  // Never passed off as the shadow.
  if (unknown) color = vec3(4.0, 0.0, 4.0);
  outColor = vec4(color, uOpacity);
}
