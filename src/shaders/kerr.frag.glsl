// Rotating black hole with a thin accretion disk, one light path per pixel. In preparation: reached from the
// diagnostic access only. The black hole on screen is drawn by blackhole.frag.glsl.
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
uniform float uShowUnknown;   // 1: a ray without an answer is painted, never passed off as the shadow

in vec2 vUv;
out vec4 outColor;

//@rays
//@gas
//@shared blackbody diskPattern gridLine cameraRay

vec3 light = vec3(0.0);
float behind = 1.0; // what is left of the light behind the disk

bool crossing(Hit hit, Photon photon) {
  // The gas in GM/c^2; its texture in Schwarzschild radii, as on the disk of today.
  float uRin = 0.5 * uKerrDisk.x, r = 0.5 * hit.r;
  if (r <= uRin || r >= uRout) return true;
  float q = inversesqrt(hit.r), q3 = q * q * q;
  float omega = 2.0 * q3 / (1.0 + uSpin * q3);
  float phi = 0.5 * PI - hit.phi; // azimuth of the scene, which turns the other way
  float footprint = uPixelAngle * 0.5 * hit.path / max(hit.tilt, 0.18);
  float lod = max(log2(footprint / r * RADIAL_SCALE * 512.0) - 0.7, 0.0);
  //@lines vec4 n = diskPattern .. float density
  float tau = uOpticalDepth * density * uDisk / max(hit.tilt, 0.02);
  if (tau < 1e-4) return true;

  float relative = frequencyRatio(hit.r, photon) * sqrt(sqrt(kerrDiskFlux(hit.r)));
  float r2 = relative * relative;
  //@lines vec3 source .. vec3 source
  float absorbed = 1.0 - exp(-tau);
  light += behind * absorbed * source;
  behind *= 1.0 - absorbed;
  return behind >= 0.004;
}

void main() {
  Ray ray = follow(receive(uLookAxes * cameraRay(vUv)));
  bool known = ray.fate == ESCAPED || ray.fate == CAPTURED || ray.fate == HIDDEN;
  // Explicit gradients, computed for every pixel: they grow where the lens compresses the sky.
  vec3 skyDir = uSkyRotation * ray.sky.yzx;
  vec3 dx = dFdx(skyDir), dy = dFdy(skyDir);
  float lon = degrees(atan(skyDir.y, skyDir.x));
  float lat = degrees(asin(clamp(skyDir.z, -1.0, 1.0)));
  float grid = max(gridLine(lat, 15.0), abs(lat) < 75.5 ? gridLine(lon, 15.0) : 0.0);
  vec3 color = light;
  if (ray.fate == ESCAPED) color += behind * (textureGrad(uSky, skyDir, dx, dy).rgb * uSkyGain + vec3(0.25, 0.45, 0.70) * grid * uGrid);
  if (!known && uShowUnknown > 0.5) color = vec3(4.0, 0.0, 4.0);
  outColor = vec4(color, 1.0);
}
