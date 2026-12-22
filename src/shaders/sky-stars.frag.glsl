precision highp float;
in vec2 vCorner;
in vec3 vColor;
out vec4 outColor;

void main() {
  outColor = vec4(vColor * exp(-0.5 * dot(vCorner, vCorner)), 1.0);
}
