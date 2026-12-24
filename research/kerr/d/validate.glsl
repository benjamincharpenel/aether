#version 300 es
// The light paths of the application (src/shaders/kerr-rays.glsl, included as it is), written out instead of drawn:
// one ray per pixel, for one observer. Compared with the reference rays by matrix.mjs and rounding.mjs.
precision highp float;
precision highp int;

uniform highp sampler2D uLook; // right, up, forward

layout(location = 0) out vec4 outSky;     // direction, fate
layout(location = 1) out vec4 outFirst;   // r and phi of the first two passages
layout(location = 2) out vec4 outThird;   // r and phi of the third, number of all passages, steps
layout(location = 3) out vec4 outVerdict; // fate and margin without following the ray, lambda, eta
layout(location = 4) out vec4 outShift;   // received over emitted frequency at the first two passages, tilt, path

//@rays
//@gas

vec4 first = vec4(0.0), shift = vec4(0.0);
vec2 third = vec2(0.0);
bool crossing(Hit hit, Photon photon) {
  float g = frequencyRatio(hit.r, photon);
  if (hit.order == 0) { first.xy = vec2(hit.r, hit.phi); shift = vec4(g, 0.0, hit.tilt, hit.path); }
  else if (hit.order == 1) { first.zw = vec2(hit.r, hit.phi); shift.y = g; }
  else if (hit.order == 2) third = vec2(hit.r, hit.phi);
  return true;
}

void main() {
  Photon photon = receive(texelFetch(uLook, ivec2(gl_FragCoord.xy), 0).xyz);
  Verdict v = verdict(photon);
  Ray ray = follow(photon);
  outSky = vec4(ray.sky, float(ray.fate));
  outFirst = first;
  outThird = vec4(third, float(ray.crossings), float(ray.steps));
  outVerdict = vec4(float(v.fate), v.margin, photon.lambda, photon.eta);
  outShift = shift;
}
