export const biometricFrostVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const biometricFrostFragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uThemeMix;
  uniform float uUnlockProgress;
  uniform float uIsMatched;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    float reveal = uIsMatched * uUnlockProgress;
    float dist = length(vUv - 0.5);
    float n = noise(vUv * 10.0 + uTime * 0.15);
    float frostAmt = 1.0 - smoothstep(reveal * 1.15 - 0.25, reveal * 1.15, dist);
    float lockMask = 1.0 - frostAmt;

    float ca = mix(0.014, 0.005, uThemeMix) * lockMask;
    vec2 warp = (n - 0.5) * vec2(0.03) * lockMask;

    vec3 texColor = vec3(
      texture2D(uTexture, vUv + warp + vec2(ca, 0.0)).r,
      texture2D(uTexture, vUv + warp).g,
      texture2D(uTexture, vUv + warp - vec2(ca, 0.0)).b
    );

    vec3 tintColor = mix(vec3(0.04, 0.05, 0.08), vec3(0.95, 0.94, 0.91), uThemeMix);
    float frostOpacity = mix(0.82, 0.68, uThemeMix) * lockMask;
    vec3 finalColor = mix(texColor, tintColor, frostOpacity);

    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 3.0);
    vec3 rimColor = mix(vec3(0.22, 0.74, 0.97), vec3(0.01, 0.52, 0.78), uThemeMix);
    finalColor += rimColor * fresnel * (0.35 + 0.45 * reveal);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;
