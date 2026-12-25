// Zeflux WebGL Shader Engine — Shared Vertex Shader, Uniform Contract & Optical Prelude
// Compatible with both WebGL 1.0 and WebGL 2.0 (strict GLSL ES 1.00) for universal GPU + SwiftShader support.

export const FULLSCREEN_VERTEX_SHADER = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const SHADER_COMMON_GLSL = /* glsl */ `
varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec2 uVelocity;
uniform float uHover;
uniform float uDarkT;
uniform float uGlassT;
uniform float uAlpha;
uniform float uMorph;
uniform float uSubBass;
uniform float uBass;
uniform float uMid;
uniform float uVocal;
uniform float uTreble;
uniform float uRms;
uniform float uBeat;
uniform float uMotionScale;
uniform float uLift;
uniform float uQuality;
uniform sampler2D uSpectrumTex;

// Zeflux Tri-Atmosphere & Brand Palette Constants (sRGB 0..1)
const vec3 EGGSHELL        = vec3(0.96471, 0.95686, 0.93725); // #f6f4ef Editorial Light paper
const vec3 WARM_TAUPE      = vec3(0.92157, 0.90588, 0.87843); // #ebe7e0 Warm archival tint
const vec3 OBSIDIAN        = vec3(0.03529, 0.03922, 0.04706); // #090a0c Obsidian Cinema
const vec3 DARK_GLASS_BASE = vec3(0.04706, 0.05882, 0.08627); // #0c0f16 Dark Glass vibrancy
const vec3 CHALK           = vec3(0.96863, 0.96078, 0.94902); // #f7f5f2 Specular chalk
const vec3 ELECTRIC_VIOLET = vec3(0.48235, 0.36078, 1.00000); // #7b5cff Electric Violet
const vec3 COBALT_SPARK    = vec3(0.01569, 0.27843, 1.00000); // #0447ff Cobalt Spark
const vec3 EMBER_ORANGE    = vec3(1.00000, 0.27843, 0.01569); // #ff4704 Zeflux Ember
const vec3 ROSE_HARM       = vec3(1.00000, 0.30980, 0.54510); // #ff4f8b Harmonic Rose
const vec3 ICE_CYAN        = vec3(0.30980, 0.81961, 1.00000); // #4fd1ff Ice Cyan
const vec3 NORDIC_TEAL     = vec3(0.09412, 0.84706, 0.78431); // #18d8c8 Nordic Cyan-Teal

// Direction-safe smoothstep (handles e0 > e1 cleanly across all WebGL drivers)
float sstep(float e0, float e1, float x) {
  float denom = e1 - e0;
  float safeDenom = abs(denom) < 1e-6 ? 1e-6 : denom;
  float t = clamp((x - e0) / safeDenom, 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float sampleBark(float uCoord) {
  return texture2D(uSpectrumTex, vec2(clamp(uCoord, 0.0, 1.0), 0.5)).r;
}

// Interleaved gradient blue-noise-like 24fps film grain (eliminates 8-bit gradient banding)
float ign(vec2 p) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(p, magic.xy)));
}

float filmGrain(vec2 fc, float t) {
  float f = floor(t * 24.0);
  return ign(fc + vec2(f * 37.0, f * 17.0)) - 0.5;
}

// ACES-inspired filmic soft tone curve
vec3 filmicTone(vec3 x) {
  vec3 a = x * (2.51 * x + 0.03);
  vec3 b = x * (2.43 * x + 0.59) + 0.14;
  return clamp(a / b, vec3(0.0), vec3(1.0));
}

// 3-stop jewel ramp (Violet/Cobalt -> Rose -> Ember) avoiding muddy complement gray
vec3 spectralRamp(float x, vec3 cA, vec3 cB, vec3 cC) {
  float t = clamp(x, 0.0, 1.0);
  if (t < 0.52) {
    return mix(cA, cC, sstep(0.0, 0.52, t));
  }
  return mix(cC, cB, sstep(0.52, 1.0, t));
}

// 4-layer overhead skylight & frosted corner glow for Dark Glass atmosphere
vec3 darkGlassBackdrop(vec2 uv, vec3 cViolet, vec3 cCyan, vec3 cEmber, float rms) {
  vec3 base = DARK_GLASS_BASE;
  float dxTop = uv.x - 0.5;
  float dyTop = 1.0 - uv.y;
  float topLight = exp(-(dxTop * dxTop) * 2.2 - (dyTop * dyTop) * 3.8);
  vec2 dLeft = uv - vec2(0.06, 0.88);
  vec2 dRight = uv - vec2(0.92, 0.22);
  float leftCorner = exp(-dot(dLeft, dLeft) * 2.8);
  float rightCorner = exp(-dot(dRight, dRight) * 2.6);
  float bottomSheen = exp(-(uv.y * uv.y) * 9.0) * 0.55;
  base += mix(cCyan, cViolet, 0.58) * topLight * (0.14 + rms * 0.07);
  base += cViolet * leftCorner * (0.12 + rms * 0.05);
  base += cEmber * rightCorner * (0.08 + rms * 0.04);
  base += mix(cCyan, CHALK, 0.35) * bottomSheen * 0.05;
  return base;
}

// Ashima 2D & 3D Simplex Noise
vec2 mod289_2(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289_4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute3(vec3 x) { return mod289_3(((x * 34.0) + 1.0) * x); }
vec4 permute4(vec4 x) { return mod289_4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise2(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289_2(i);
  vec3 p = permute3(
    permute3(i.y + vec3(0.0, i1.y, 1.0))
    + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float snoise3(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289_3(i);
  vec4 p = permute4(
    permute4(
      permute4(i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0)
    )
    + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;
