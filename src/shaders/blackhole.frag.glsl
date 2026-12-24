// Schwarzschild black hole with a thin accretion disk, one light path per pixel.
//
// Units: r_s = 2GM/c^2 = 1 and c = 1. Rays are traced backwards, from the camera to the scene.
//
// EXACT IN THE MODEL  shape of the light paths (null geodesics, integrated with RK4), direction seen
//                     by a static observer, gravitational and Doppler shifts of circular orbits,
//                     flux of a thin relativistic disk without torque at its inner edge.
// APPROXIMATE         first-order bending outside the sphere r = uBound, disk thickness, opacity.
// ARTISTIC            disk texture, brightness scale, displayed temperature.
//
// The integrator is mirrored in src/modules/singularity/physics/geodesic.ts and tested there.
precision highp float;
precision highp samplerCube;

#define PI 3.14159265359
#define MAX_STEPS 256
#define RING_SAMPLES 7
#define B_CRITICAL 2.59807621
#define RADIAL_SCALE 1.9 // noise tiles per unit of ln r

uniform samplerCube uSky;
uniform sampler2D uNoise;
uniform sampler2D uBlackbody;
uniform highp sampler2D uDiskTable; // smooth part of the flux of the disk

uniform mat4 uInverseProjection;
uniform mat4 uCameraWorld;
uniform vec3 uCamera;
uniform mat3 uSkyRotation;
uniform float uPixelAngle;   // radians per pixel at the image centre

uniform float uRayStep;
uniform int uMaxSteps;
uniform float uBound;

uniform float uLensing;      // 0 straight light, 1 general relativity
uniform float uDoppler;
uniform float uRedshift;

uniform float uTime;         // in r_s / c
uniform float uDisk;         // global disk presence
uniform float uRin;
uniform float uDiskScale;    // makes the greatest flux 1
uniform float uDiskSlack;    // 1 - sqrt(3 / uRin), exact
uniform float uRout;
uniform float uThickness;    // H / r
uniform float uOpticalDepth;
uniform float uTemperature;  // displayed peak temperature, kelvin
uniform float uContrast;
uniform float uDiskGain;
uniform float uSkyGain;
uniform float uGrid;
uniform vec2 uGuides;      // last stable orbit, photon orbit

in vec2 vUv;
out vec4 outColor;

float approxErf(float x) {
  return sign(x) * sqrt(1.0 - exp(-1.2732 * x * x));
}

vec3 accel(vec3 x, float k) {
  float r2 = dot(x, x);
  return x * (k / (r2 * r2 * sqrt(r2)));
}

// First-order bending from abscissa s to infinity on a line of impact parameter b.
float weakDeflection(float b, float s) {
  float r = sqrt(b * b + s * s);
  float a = s > 0.0 ? b / (r * (r + s)) : (1.0 - s / r) / b;
  return a - s * b / (2.0 * r * r * r);
}

vec3 blackbody(float kelvin) {
  float u = clamp(log(kelvin / 800.0) / log(50.0), 0.0, 1.0);
  return texture(uBlackbody, vec2(u, 0.5)).rgb;
}

// Flux of the disk over its greatest value, r > uRin (Page & Thorne 1974, no rotation). Mirror of
// readTable() in rendering/diskTable.ts: changing one means changing the other. The factors that vanish
// at the edge are written out, from r - uRin and not from 1 - xi, which has no digits left there.
float diskFlux(float r) {
  float xi = sqrt(uRin / r);
  int last = textureSize(uDiskTable, 0).x - 1;
  float place = xi * float(last);
  int i = min(int(place), last - 1);
  float smoothPart = mix(texelFetch(uDiskTable, ivec2(i, 0), 0).r, texelFetch(uDiskTable, ivec2(i + 1, 0), 0).r, place - float(i));
  float gap = (r - uRin) / (r * (1.0 + xi));
  float xi2 = xi * xi;
  return uDiskScale * xi2 * xi2 * xi2 * gap * (0.5 * gap + uDiskSlack * xi) * smoothPart / (1.0 - 1.5 / r);
}

// Turbulent pattern carried by the orbital motion. Two copies, each reset periodically and
// cross-faded, keep the differential rotation from winding the texture up indefinitely.
vec4 diskPattern(float phi, float r, float omega, float lod) {
  const float PERIOD = 70.0;
  float v = log(r) * RADIAL_SCALE;
  vec4 sum = vec4(0.0);
  float norm = 0.0;
  for (int i = 0; i < 2; i++) {
    float f = fract(uTime / PERIOD + 0.5 * float(i));
    float w = 1.0 - abs(2.0 * f - 1.0);
    float turn = (phi + omega * PERIOD * (f + 0.25)) / (2.0 * PI);
    float seed = 0.37 * float(i);
    vec4 broad = textureLod(uNoise, vec2(turn + seed, v), lod);
    vec4 fine = textureLod(uNoise, vec2(turn * 2.0 - seed, v * 3.7 + seed), lod + 1.9);
    sum += w * (vec4(broad.r, broad.g, fine.b, fine.g) - 0.5);
    norm += w * w;
  }
  return sum / sqrt(norm) + 0.5;
}

// Adds the light of the disk along the segment p0 -> p1 to `color`, attenuated by `trans`.
void crossDisk(vec3 p0, vec3 p1, float bending, float photonL, float path, float lapseObserver,
               inout vec3 color, inout float trans) {
  float hMax = uThickness * uRout * 1.3;
  if (min(abs(p0.y), abs(p1.y)) > 3.0 * hMax && p0.y * p1.y > 0.0) return;

  float dy = p1.y - p0.y;
  // The gas is looked up where the ray crosses the midplane, even just outside the segment: steps
  // sharing the thickness of the layer then agree, instead of overlaying shifted copies.
  float t = abs(dy) > 1e-6 ? clamp(-p0.y / dy, -1.5, 2.5) : 0.5;
  vec3 p = mix(p0, p1, t);
  float r = length(p.xz);
  if (r <= uRin || r >= uRout) return;

  float segment = distance(p0, p1);
  vec3 dir = (p1 - p0) / segment;
  float omega = sqrt(0.5 / (r * r * r));
  float phi = atan(p.z, p.x);

  // Texture level from the size of a pixel on the disk in texels of the 512-wide noise.
  float footprint = uPixelAngle * path / max(abs(dir.y), 0.18);
  // Extrapolating a curved ray along its chord misplaces the crossing: blur by that error.
  float reach = segment * (abs(t - 0.5) + 0.5);
  footprint += 0.12 * bending / (r * r * r * r) * reach * reach / max(abs(dir.y), 0.02);
  float lod = max(log2(footprint / r * RADIAL_SCALE * 512.0) - 0.7, 0.0);
  vec4 n = diskPattern(phi, r, omega, lod);
  float rings = textureLod(uNoise, vec2(0.37, log(r) * 1.9), lod).a;

  float clumps = mix(1.0, smoothstep(0.12, 0.80, n.r * 0.5 + n.g * 0.5), uContrast);
  float filaments = mix(1.0, 0.16 + 2.4 * n.a * n.a * (0.35 + 1.3 * n.b), uContrast);
  float bands = mix(1.0, smoothstep(0.25, 0.68, rings) * 1.2 + 0.12, uContrast * 0.85);

  float inner = smoothstep(uRin, uRin * 1.06, r);
  float outer = 1.0 - smoothstep(uRout * 0.55, uRout, r + (n.r - 0.5) * uRout * 0.35 * uContrast);
  float density = inner * outer * clumps * bands;

  // Optical depth of the segment through a Gaussian layer of scale height h.
  float h = uThickness * r * (0.7 + 0.6 * n.r);
  float k = 0.70710678 / h;
  float column = abs(dy) > 0.02 * h
    ? 0.5 * abs(approxErf(p1.y * k) - approxErf(p0.y * k)) * segment / abs(dy)
    : segment * exp(-0.25 * (p0.y + p1.y) * (p0.y + p1.y) * k * k) / (h * 2.5066);
  float tau = uOpticalDepth * density * column * uDisk;
  if (tau < 1e-4) return;

  // Frequency ratio observed / emitted, split into its gravitational and Doppler factors.
  float gravity = sqrt(1.0 - 1.0 / r) / lapseObserver;
  float beta2 = 0.5 / (r - 1.0);
  float doppler = sqrt(1.0 - beta2) / (1.0 - omega * photonL);
  float g = mix(1.0, gravity, uRedshift) * mix(1.0, doppler, uDoppler);

  float relative = g * sqrt(sqrt(diskFlux(r))); // temperature over the greatest one, as received
  float r2 = relative * relative;
  vec3 source = blackbody(relative * uTemperature) * r2 * r2 * filaments * uDiskGain;

  float absorbed = 1.0 - exp(-tau);
  color += trans * absorbed * source;
  trans *= 1.0 - absorbed;
}

// Thin reference circles in the equatorial plane, seen through the lens like the disk. Drawn on the
// first crossing only: the secondary images would clutter the picture.
vec3 guides(vec3 p0, vec3 p1, float path) {
  vec3 p = mix(p0, p1, p0.y / (p0.y - p1.y));
  float r = length(p.xz);
  float width = uPixelAngle * path / max(abs(normalize(p1 - p0).y), 0.1);
  float phi = atan(p.z, p.x);
  float isco = 1.0 - smoothstep(0.4, 1.3, abs(r - 3.0) / width);
  float photon = (1.0 - smoothstep(0.4, 1.3, abs(r - 1.5) / width)) * step(0.5, fract(phi * 24.0 / (2.0 * PI)));
  return vec3(0.57, 0.79, 1.0) * (isco * uGuides.x + photon * uGuides.y) * 0.9;
}

float gridLine(float value, float spacing) {
  float d = abs(fract(value / spacing - 0.5) - 0.5) * spacing;
  float w = fwidth(value);
  return w > spacing * 0.25 ? 0.0 : 1.0 - smoothstep(0.4, 1.4, d / max(w, 1e-6));
}

struct Light {
  vec3 color;
  float trans;   // what remains of the light behind the disk, 0 for a captured ray
  vec3 outDir;   // direction from which the background light comes
};

// Follows the light received from `dir`, a direction in the local frame of a static observer.
Light trace(vec3 dir) {
  float rc = length(uCamera);
  vec3 rhat = uCamera / rc;
  float lapseObserver = sqrt(1.0 - 1.0 / rc);

  // From the local frame to pseudo-Cartesian coordinates.
  float mu = dot(dir, rhat);
  vec3 v = normalize(dir + rhat * mu * (sqrt(1.0 - uLensing / rc) - 1.0));

  // Normalise to unit energy: |v|^2 = 1 + h^2 / r^3.
  float cosA = dot(v, rhat);
  v /= sqrt(1.0 - uLensing * max(1.0 - cosA * cosA, 0.0) / rc);
  vec3 momentum = cross(uCamera, v);
  float h2 = dot(momentum, momentum);
  float b = max(sqrt(h2), 1e-4);
  float photonL = -momentum.y; // the photon travels along -v

  vec3 x = uCamera;
  vec3 color = vec3(0.0);
  float trans = 1.0;
  bool escaped = false;
  float path = 0.0;
  float k = -1.5 * uLensing * h2;

  bool march = true;
  bool crossed = false;
  if (rc > uBound) {
    float s = dot(uCamera, normalize(v));
    float edge = uBound / sqrt(1.0 - uLensing / uBound);
    if (s > 0.0 || b >= edge) {
      march = false;
      escaped = true;
    } else {
      // Jump to the bounding sphere; see traceFromInfinity() in geodesic.ts.
      float speed = sqrt(1.0 + uLensing * h2 / (uBound * uBound * uBound));
      float sinE = min(b / (uBound * speed), 1.0);
      float cosE = sqrt(1.0 - sinE * sinE);
      vec3 d = normalize(v);
      vec3 away = normalize(uCamera - d * s);
      float bend = uLensing * (weakDeflection(b, s) - weakDeflection(b, -uBound * cosE));
      vec3 d2 = d * cos(bend) - away * sin(bend);
      vec3 away2 = away * cos(bend) + d * sin(bend);
      x = uBound * (-cosE * d2 + sinE * away2);
      v = speed * d2;
      path = distance(uCamera, x);
    }
  }

  if (march) {
    for (int i = 0; i < MAX_STEPS; i++) {
      if (i >= uMaxSteps) break;
      float r = length(x);
      bool inward = dot(x, v) < 0.0;
      // An ingoing photon inside its photon sphere never comes back.
      if ((r < 1.5 * uLensing && inward) || r < 1.0) break;
      if (r > uBound && !inward) {
        escaped = true;
        break;
      }
      float dt = uRayStep * r;
      vec3 k1 = accel(x, k);
      vec3 v2 = v + 0.5 * dt * k1;
      vec3 k2 = accel(x + 0.5 * dt * v, k);
      vec3 v3 = v + 0.5 * dt * k2;
      vec3 k3 = accel(x + 0.5 * dt * v2, k);
      vec3 v4 = v + dt * k3;
      vec3 k4 = accel(x + dt * v3, k);
      vec3 next = x + (dt / 6.0) * (v + 2.0 * v2 + 2.0 * v3 + v4);
      v += (dt / 6.0) * (k1 + 2.0 * k2 + 2.0 * k3 + k4);

      path += dt;
      crossDisk(x, next, -k, photonL, path, lapseObserver, color, trans);
      if (!crossed && x.y * next.y <= 0.0) {
        crossed = true;
        color += guides(x, next, path);
      }
      x = next;
      if (trans < 0.004) break;
    }
  }

  // Remaining bending between the last position and infinity.
  vec3 outDir = normalize(v);
  if (escaped) {
    float s = dot(x, outDir);
    vec3 perp = x - outDir * s;
    float len = length(perp);
    if (len > 1e-4) {
      float bend = uLensing * weakDeflection(max(b, 1e-3), s);
      outDir = outDir * cos(bend) - perp / len * sin(bend);
    }
  }

  return Light(color, escaped ? trans : 0.0, outDir);
}

vec3 cameraRay(vec2 uv) {
  vec4 view = uInverseProjection * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
  return mat3(uCameraWorld) * normalize(view.xyz / view.w);
}

// Impact parameter of a ray leaving a static observer; tells how close it is to the photon ring.
float impactParameter(vec3 dir) {
  float rc = length(uCamera);
  return rc * length(cross(dir, uCamera / rc)) / sqrt(1.0 - 1.0 / rc);
}

void main() {
  vec3 dir = cameraRay(vUv);
  Light light = trace(dir);

  // The photon ring is thinner than a pixel: neighbouring pixels are supersampled.
  float perPixel = uPixelAngle * length(uCamera);
  float critical = abs(impactParameter(dir) - B_CRITICAL);
  if (uLensing > 0.5 && critical < max(0.04, 2.0 * perPixel)) {
    vec2 px = vec2(dFdx(vUv.x), dFdy(vUv.y));
    vec2 offsets[RING_SAMPLES] = vec2[](
      vec2(-0.44, 0.19), vec2(-0.31, -0.31), vec2(-0.19, 0.44), vec2(0.06, -0.44),
      vec2(0.19, 0.31), vec2(0.31, -0.19), vec2(0.44, 0.06));
    for (int i = 0; i < RING_SAMPLES; i++) {
      Light extra = trace(cameraRay(vUv + offsets[i] * px));
      light.color += extra.color;
      light.trans += extra.trans;
    }
    light.color /= float(RING_SAMPLES + 1);
    light.trans /= float(RING_SAMPLES + 1);
  }

  // Explicit gradients: they grow where the lens compresses the sky, which filters it correctly.
  vec3 skyDir = uSkyRotation * light.outDir;
  vec3 dx = dFdx(skyDir), dy = dFdy(skyDir);
  float lon = degrees(atan(skyDir.y, skyDir.x));
  float lat = degrees(asin(clamp(skyDir.z, -1.0, 1.0)));
  float grid = max(gridLine(lat, 15.0), abs(lat) < 75.5 ? gridLine(lon, 15.0) : 0.0);
  vec3 sky = textureGrad(uSky, skyDir, dx, dy).rgb * uSkyGain;
  vec3 color = light.color + light.trans * (sky + vec3(0.25, 0.45, 0.70) * grid * uGrid);
  outColor = vec4(color, 1.0);
}
