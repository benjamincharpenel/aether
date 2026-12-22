// Final image: bloom, exposure, filmic tone curve, vignette, grain, sRGB encoding.
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform vec2 uSceneTexel;
uniform float uExposure;
uniform float uBloomStrength;
uniform float uFade;   // 0 black, 1 image
uniform float uSeed;
uniform float uAspect;
in vec2 vUv;
out vec4 outColor;

// ACES fitted curve (Stephen Hill, MIT licence), input and output in linear sRGB.
vec3 aces(vec3 c) {
  const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  c = IN * c;
  c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081);
  return clamp(OUT * c, 0.0, 1.0);
}

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec3 curve(vec3 c) { return c / (1.0 + c); }

// Edge smoothing on the tone-mapped signal: averages along contrasted edges only.
vec3 sceneColor() {
  vec3 m = texture(uScene, vUv).rgb;
  const vec3 L = vec3(0.299, 0.587, 0.114);
  vec2 o = uSceneTexel;
  float nw = dot(curve(texture(uScene, vUv + vec2(-o.x, o.y)).rgb), L);
  float ne = dot(curve(texture(uScene, vUv + o).rgb), L);
  float sw = dot(curve(texture(uScene, vUv - o).rgb), L);
  float se = dot(curve(texture(uScene, vUv + vec2(o.x, -o.y)).rgb), L);
  float lm = dot(curve(m), L);
  float lo = min(lm, min(min(nw, ne), min(sw, se)));
  float hi = max(lm, max(max(nw, ne), max(sw, se)));
  if (hi - lo < 0.09) return m;
  vec2 d = vec2((sw + se) - (nw + ne), (ne + se) - (nw + sw));
  d = clamp(d / (min(abs(d.x), abs(d.y)) + 0.03), -4.0, 4.0) * o;
  vec3 a = 0.5 * (curve(texture(uScene, vUv + d * -0.1667).rgb) + curve(texture(uScene, vUv + d * 0.1667).rgb));
  return a / max(1.0 - a, 1e-3);
}

void main() {
  vec3 c = sceneColor() + texture(uBloom, vUv).rgb * uBloomStrength;
  vec2 p = (vUv - 0.5) * vec2(min(uAspect, 1.8), 1.0);
  c *= uExposure * (1.0 - 0.42 * smoothstep(0.25, 1.15, length(p)));
  c = aces(c) * uFade;
  c = mix(c * 12.92, 1.055 * pow(max(c, 1e-6), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  // Fine grain, which also dithers the dark gradients.
  float n = hash(gl_FragCoord.xy + uSeed) + hash(gl_FragCoord.yx + uSeed + 7.0) - 1.0;
  outColor = vec4(c + n * 0.011, 1.0);
}
