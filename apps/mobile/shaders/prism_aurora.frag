#include <flutter/runtime_effect.glsl>

uniform vec2 uSize;
uniform float uTime;
uniform float uIsDark;

out vec4 fragColor;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = FlutterFragCoord().xy / max(uSize, vec2(1.0));
  vec3 base = uIsDark > 0.5 ? vec3(0.031, 0.043, 0.086) : vec3(0.957, 0.965, 0.984);
  vec3 violet = uIsDark > 0.5 ? vec3(0.545, 0.361, 0.965) : vec3(0.427, 0.157, 0.851);
  vec3 cyan = uIsDark > 0.5 ? vec3(0.133, 0.827, 0.933) : vec3(0.055, 0.455, 0.565);

  float wave1 = sin(uv.x * 3.1 + uTime * 0.35) * cos(uv.y * 2.4 - uTime * 0.25);
  float glowV = smoothstep(0.95, 0.0, length(uv - vec2(0.22 + 0.06 * wave1, 0.18)));
  float glowC = smoothstep(0.95, 0.0, length(uv - vec2(0.82 - 0.05 * wave1, 0.78)));

  float intensity = uIsDark > 0.5 ? 0.16 : 0.07;
  vec3 col = base + violet * glowV * intensity + cyan * glowC * intensity;

  float grain = (hash(uv * uSize + uTime * 12.0) - 0.5) * 0.014;
  fragColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);
}
