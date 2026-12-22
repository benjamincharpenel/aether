// Diffuse Milky Way. ARTISTIC RECONSTRUCTION: the band follows the real galactic plane and centre,
// the Magellanic Clouds sit at their real positions, but textures and dust lanes are procedural.
precision highp float;
in vec3 vDirection;
out vec4 outColor;

// Equatorial J2000 to galactic (rows: galactic centre, l = 90 deg, north galactic pole).
const mat3 EQ_TO_GAL = transpose(mat3(
  -0.0548755604, -0.8734370902, -0.4838350155,
   0.4941094279, -0.4448296300,  0.7469822445,
  -0.8676661490, -0.1980763734,  0.4559837762));

float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

float vnoise(vec3 p) {
  vec3 i = floor(p), f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float fbm(vec3 p, int octaves) {
  float sum = 0.0, amp = 0.5;
  for (int i = 0; i < octaves; i++) {
    sum += amp * vnoise(p);
    p = p * 2.03 + 19.7;
    amp *= 0.52;
  }
  return sum;
}

vec3 galactic(float lDeg, float bDeg) {
  float l = radians(lDeg), b = radians(bDeg);
  return vec3(cos(b) * cos(l), cos(b) * sin(l), sin(b));
}

float cloud(vec3 g, vec3 center, float radius) {
  float d = acos(clamp(dot(g, center), -1.0, 1.0)) / radians(radius);
  return exp(-d * d * 1.6);
}

void main() {
  vec3 g = EQ_TO_GAL * normalize(vDirection);
  float b = asin(clamp(g.z, -1.0, 1.0));
  float toCentre = acos(clamp(g.x, -1.0, 1.0)); // angle to the galactic centre

  float warp = fbm(g * 3.0 + 4.0, 5) - 0.5;
  float bw = b + warp * 0.10;

  float inner = exp(-toCentre * toCentre * 0.38);
  float width = mix(0.085, 0.16, inner);
  float band = exp(-abs(bw) / width) * mix(0.42, 1.0, inner);
  float bulge = exp(-(toCentre * toCentre * 9.0 + b * b * 26.0));
  float grain = fbm(g * 9.0 + 11.0, 7);
  float light = (band * mix(0.15, 1.7, smoothstep(0.30, 0.72, grain)) + bulge * 0.9);

  // Dust: filaments close to the plane, thicker towards the centre.
  float f1 = fbm(g * vec3(7.0, 7.0, 15.0) + warp * 2.5, 7);
  float f2 = fbm(g * vec3(17.0, 17.0, 30.0) - 5.0, 6);
  float lane = exp(-pow(abs(b + warp * 0.12 + 0.01) / 0.055, 1.6));
  float veil = exp(-abs(b) / 0.16) * smoothstep(0.48, 0.72, f1);
  float dust = lane * smoothstep(0.30, 0.62, f1 * 0.65 + f2 * 0.35) * 1.9 + veil * 1.2 * f2;
  vec3 extinction = exp(-dust * vec3(1.0, 1.15, 1.34));

  vec3 warm = vec3(1.0, 0.89, 0.77);
  vec3 cool = vec3(0.66, 0.80, 1.0);
  vec3 color = mix(cool, warm, clamp(inner * 0.75 + bulge * 0.5, 0.0, 1.0)) * light * extinction;

  // Emission nebulae, sparse, along the plane.
  float hii = smoothstep(0.66, 0.86, fbm(g * 14.0 + 31.0, 5)) * exp(-abs(b) / 0.05);
  color += vec3(0.55, 0.16, 0.18) * hii * 0.35;

  color += vec3(0.75, 0.84, 1.0) * 0.42 * cloud(g, galactic(280.5, -32.9), 3.2) * (0.5 + grain); // LMC
  color += vec3(0.75, 0.84, 1.0) * 0.24 * cloud(g, galactic(302.8, -44.3), 1.6) * (0.5 + grain); // SMC

  vec3 floorLight = vec3(0.0008, 0.0012, 0.0021) * (0.6 + 0.8 * grain);
  // The square darkens the faint outskirts and keeps the bright clouds.
  outColor = vec4(floorLight + color * mix(color, vec3(1.0), 0.28) * 0.095, 1.0);
}
