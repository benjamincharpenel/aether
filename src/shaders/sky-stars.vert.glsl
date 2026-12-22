// One camera-facing quad per catalogue star, drawn on the unit sphere around the cube camera.
precision highp float;
uniform mat4 projectionMatrix;
uniform mat4 viewMatrix;
uniform sampler2D uBlackbody;
uniform float uTexel; // angular size of a cube texel, radians

in vec3 position;      // quad corner in [-1, 1]
in vec3 aDirection;    // unit vector, equatorial J2000
in vec2 aPhotometry;   // apparent magnitude, colour temperature in kelvin

out vec2 vCorner;
out vec3 vColor;

void main() {
  float flux = pow(10.0, -0.4 * aPhotometry.x);
  // Display compression: real fluxes span a factor of about 6000 between the brightest and faintest stars.
  float peak = 13.0 * pow(flux, 0.80);
  float sigma = max(0.0006, uTexel * 0.52) * (1.0 + 0.35 * smoothstep(3.0, -1.5, aPhotometry.x));

  float u = clamp(log(aPhotometry.y / 800.0) / log(50.0), 0.0, 1.0);
  // Mixed towards white: the eye barely sees the colour of point sources.
  vColor = mix(vec3(1.0), texture(uBlackbody, vec2(u, 0.5)).rgb, 0.75) * peak;
  vCorner = position.xy * 3.0;

  vec3 right = normalize(cross(abs(aDirection.z) < 0.9 ? vec3(0, 0, 1) : vec3(1, 0, 0), aDirection));
  vec3 up = cross(aDirection, right);
  vec3 p = aDirection + (right * vCorner.x + up * vCorner.y) * sigma;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}
