// Plain sky seen by the camera: shown before a module scene is loaded.
precision highp float;
uniform samplerCube uSky;
uniform mat4 uInverseProjection;
uniform mat4 uCameraWorld;
uniform mat3 uSkyRotation;
uniform float uSkyGain;
in vec2 vUv;
out vec4 outColor;

void main() {
  vec4 view = uInverseProjection * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec3 dir = mat3(uCameraWorld) * normalize(view.xyz / view.w);
  outColor = vec4(texture(uSky, uSkyRotation * dir).rgb * uSkyGain, 1.0);
}
