// The gas of the disk around a rotating black hole: circular orbits (Bardeen, Press & Teukolsky 1972) and flux
// (Page & Thorne 1974). Single precision twin of core/physics/kerrOrbits.ts and rendering/diskTable.ts. Goes with
// kerr-rays.glsl. Radii in GM/c^2.

uniform highp sampler2D uKerrDiskTable; // smooth part of the flux, one value per texel
uniform vec3 uKerrDisk;                 // inner edge, scale that makes the greatest flux 1, slack

// 1 - 3 / r + 2 a / r^(3/2): positive where circular orbits exist.
float orbitRoom(float q) { return 1.0 + q * q * (2.0 * uSpin * q - 3.0); }

// Received over emitted frequency (Cunningham 1975, A7 to A9): gravitation, motion of the gas and of the observer.
float frequencyRatio(float r, Photon photon) {
  float q = inversesqrt(r), q3 = q * q * q;
  float clock = (1.0 + uSpin * q3) / sqrt(orbitRoom(q));
  float rate = q3 / (1.0 + uSpin * q3);
  return photon.energy / (clock * (1.0 - rate * photon.lambda));
}

// The same ratio in two factors, to be switched off one at a time. The split is a convention, and the usual one without
// rotation: gravitation is what light from an observer without angular momentum would undergo, apart from its direction;
// the rest is the motion of the gas, dragging included. Another choice of observer would share them otherwise.
vec2 frequencyParts(float r, Photon photon) {
  float q = inversesqrt(r), q2 = q * q, q3 = q * q2, a2 = uSpin * uSpin;
  float lapse = sqrt((1.0 - 2.0 * q2 + a2 * q2 * q2) / (1.0 + q2 * q2 * a2 * (1.0 + 2.0 * q2)));
  float clock = (1.0 + uSpin * q3) / sqrt(orbitRoom(q));
  float rate = q3 / (1.0 + uSpin * q3);
  return vec2(photon.energy * lapse, 1.0 / (clock * lapse * (1.0 - rate * photon.lambda)));
}

// Flux over its greatest value, for r beyond the inner edge: readTable().
float kerrDiskFlux(float r) {
  float edge = uKerrDisk.x, xi = sqrt(edge / r);
  int last = textureSize(uKerrDiskTable, 0).x - 1;
  float place = xi * float(last);
  int i = min(int(place), last - 1);
  float smoothPart = mix(texelFetch(uKerrDiskTable, ivec2(i, 0), 0).r, texelFetch(uKerrDiskTable, ivec2(i + 1, 0), 0).r, place - float(i));
  float gap = (r - edge) / (r * (1.0 + xi)), xi2 = xi * xi;
  return uKerrDisk.y * xi2 * xi2 * xi2 * gap * (0.5 * gap + uKerrDisk.z * xi) * smoothPart / orbitRoom(inversesqrt(r));
}
