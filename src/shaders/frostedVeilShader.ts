export const frostedVeilVertexShader = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uDissolve;
  uniform vec2 uPointer;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle glass breathing ripple when veiled
    float veilAmount = 1.0 - uDissolve;
    float wave = sin(pos.x * 3.5 + uTime * 1.4) * cos(pos.y * 3.5 + uTime * 1.1);
    pos.z += wave * 0.025 * veilAmount;

    // Slight pointer parallax depth
    pos.z += (uPointer.x * (uv.x - 0.5) + uPointer.y * (uv.y - 0.5)) * 0.04;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const frostedVeilFragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uDissolve;     // 0.0 = fully frosted veil, 1.0 = crystal clear unlocked
  uniform float uDarkMode;     // 1.0 = Obsidian Darkroom, 0.0 = Daylight Lightroom
  uniform vec2 uPointer;

  // Hash & 2D Value Noise for organic frosted crystal dispersion
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amp = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amp * noise(p);
      p *= 2.04;
      amp *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv;
    float veil = 1.0 - smoothstep(0.0, 1.0, uDissolve);

    // Multi-octave frost field + radial unlock ripple from pointer / center
    float field = fbm(uv * 7.5 + vec2(uTime * 0.08, -uTime * 0.06));
    float microFrost = noise(uv * 90.0 + uTime * 0.25);

    // Dissolve mask edge
    float threshold = uDissolve * 1.35 - 0.15;
    float edgeMask = smoothstep(threshold - 0.16, threshold + 0.08, field);
    float localVeil = clamp(edgeMask * veil + veil * 0.25, 0.0, 1.0);

    // Optical refraction displacement through frosted glass
    vec2 refractOffset = vec2(
      fbm(uv * 16.0 + vec2(3.1, uTime * 0.15)) - 0.5,
      fbm(uv * 16.0 + vec2(uTime * 0.12, 8.7)) - 0.5
    ) * 0.095 * localVeil;

    // Subtle chromatic dispersion on frosted regions
    float chroma = 0.008 * localVeil;
    float r = texture2D(uTexture, clamp(uv + refractOffset + vec2(chroma, 0.0), 0.002, 0.998)).r;
    float g = texture2D(uTexture, clamp(uv + refractOffset, 0.002, 0.998)).g;
    float b = texture2D(uTexture, clamp(uv + refractOffset - vec2(chroma, 0.0), 0.002, 0.998)).b;
    vec3 refractedColor = vec3(r, g, b);

    // 9-tap soft frosted blur approximation when veiled
    vec3 blurAccum = refractedColor;
    if (localVeil > 0.02) {
      float rad = 0.018 * localVeil;
      blurAccum += texture2D(uTexture, clamp(uv + refractOffset + vec2(rad, rad), 0.002, 0.998)).rgb;
      blurAccum += texture2D(uTexture, clamp(uv + refractOffset + vec2(-rad, rad), 0.002, 0.998)).rgb;
      blurAccum += texture2D(uTexture, clamp(uv + refractOffset + vec2(rad, -rad), 0.002, 0.998)).rgb;
      blurAccum += texture2D(uTexture, clamp(uv + refractOffset + vec2(-rad, -rad), 0.002, 0.998)).rgb;
      blurAccum *= 0.2;
    }

    vec3 sharpColor = texture2D(uTexture, uv).rgb;
    vec3 baseColor = mix(sharpColor, blurAccum, localVeil);

    // Frosted milky tint + dark/light theme glass specular
    vec3 glassTint = mix(vec3(0.95, 0.97, 1.0), vec3(0.11, 0.14, 0.24), uDarkMode);
    baseColor = mix(baseColor, glassTint, localVeil * 0.34);

    // Luminous dissolve border (studio cyan / indigo biometric beam)
    float ring = smoothstep(0.0, 0.09, abs(field - threshold));
    float beam = (1.0 - ring) * sin(uDissolve * 3.14159);
    vec3 beamColor = mix(vec3(0.31, 0.27, 0.90), vec3(0.13, 0.83, 0.93), 0.6);
    baseColor += beamColor * beam * 0.72;

    // Interactive pointer sheen on the glass surface
    float dist = length(uv - (uPointer * 0.5 + 0.5));
    float sheen = exp(-dist * 4.5) * 0.18 * (0.35 + localVeil * 0.65);
    baseColor += vec3(0.75, 0.88, 1.0) * sheen;

    // Subtle analog film grain across the frame
    float grain = (microFrost - 0.5) * 0.032;
    baseColor += grain;

    gl_FragColor = vec4(clamp(baseColor, 0.0, 1.0), 1.0);
  }
`;
