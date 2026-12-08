// SHADER 3: True 3D Volumetric Polar Aurora + Horizon Mirror Lake + Micro-Starfield
// Perspective raymarched 3D horizontal sky planes with Nimitz folded triangle-wave
// aurora curtains, interleaved-gradient-noise jitter (zero banding), live 64-band
// Bark FFT modulation, Zeflux Nordic-Chromatic emission (#4fd1ff Cyan -> #7b5cff
// Electric Violet -> #ff4f8b Rose -> #ff4704 Ember), twinkling micro-starfield,
// calm sub-bass-rippled mirror lake reflection, cursor parallax, and Tri-Atmosphere.

import { SHADER_COMMON_GLSL } from './common.glsl';

export const AURORA_FRAGMENT_SHADER = /* glsl */ `
${SHADER_COMMON_GLSL}

// Fast Nimitz folded triangle wave primitives (pure ALU fract/abs)
float tri(float x) {
  return clamp(abs(fract(x) - 0.5), 0.01, 0.49);
}

vec2 tri2(vec2 p) {
  float tx = tri(p.x);
  return vec2(tx + tri(p.y), tri(p.y + tx));
}

// 3-octave folded polar aurora curtain sheet density (zero trig/pow/exp/sqrt inside)
float triAuroraDensity(vec2 pIn, mat2 rotTime) {
  const mat2 m2 = mat2(0.95534, 0.29552, -0.29552, 0.95534);
  vec2 p = vec2(pIn.x * 0.76, pIn.y * 1.16);
  vec2 bp = p;

  // Octave 1: grand sweeping Arctic aurora ribbon arc
  vec2 dg = rotTime * (tri2(bp * 1.82) * 0.76);
  p -= dg * 0.38;
  bp *= 1.32;
  p *= 1.21;
  float rz = tri(p.x + tri(p.y)) * 0.90;
  p = -(m2 * p);

  // Octave 2: crisp sinuous curtain ripples & fold pleats
  dg = rotTime * (tri2(bp * 1.90) * 0.70);
  p -= dg * 0.78;
  bp *= 1.35;
  p *= (1.22 + (rz - 0.48) * 0.06);
  rz += tri(p.x + tri(p.y)) * 0.42;
  p = -(m2 * p);

  // Octave 3: fine luminous filament detail along curtain crest (trimmed on mobile GPUs)
  if (uQuality >= 0.8) {
    rz += tri(p.x * 1.48 + tri(p.y * 1.48)) * 0.19;
  } else {
    rz += 0.048;
  }

  // Bounded-derivative C1 ribbon isolation (sharp curtain pleats, velvety clear sky corridors)
  float ribbonCore = clamp((0.238 - rz) * 5.6, 0.0, 1.0);
  float sharp = ribbonCore * ribbonCore * (1.0 + 0.55 * ribbonCore);

  // Delicate vertical electron-stream ray filaments
  float rays = 0.66 + 0.56 * tri(pIn.y * 6.8 + pIn.x * 3.2 + rz * 2.4);
  return sharp * rays;
}

// Sub-pixel astronomical hash for pinpoint twinkling micro-starfield
vec2 starHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.x, p.y, p.x) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

vec3 sampleStarLayer(vec2 angUv, float scale, float threshold, float timeS) {
  vec2 gv = angUv * scale;
  vec2 id = floor(gv);
  vec2 f = fract(gv) - 0.5;
  vec2 rnd = starHash22(id);
  if (rnd.x < threshold) {
    return vec3(0.0);
  }
  vec2 offset = (rnd - 0.5) * 0.64;
  float d = length(f - offset);
  float starR = mix(0.025, 0.048, fract(rnd.y * 17.3));
  float core = exp(-(d * d) / (starR * starR));
  float twinkle = 0.68 + 0.32 * sin(timeS * (1.5 + rnd.y * 3.0) + rnd.x * 62.83);
  float brightness = sstep(threshold, 1.0, rnd.x) * core * twinkle;
  vec3 tint = mix(vec3(0.76, 0.88, 1.00), vec3(1.00, 0.94, 0.84), fract(rnd.x * 31.7));
  return tint * brightness;
}

// Minimalist low Arctic fjord ridge silhouette anchoring the horizon
float horizonRidgeHeight(float x) {
  float w1 = 0.5 + 0.5 * sin(x * 1.55 + 1.2);
  float w2 = 0.5 + 0.5 * cos(x * 3.65 - 0.6);
  float w3 = 0.5 + 0.5 * sin(x * 8.40 + 2.1);
  float raw = w1 * 0.54 + w2 * 0.31 + w3 * 0.15;
  float valley = 0.28 + 0.72 * sstep(0.06, 0.92, abs(x));
  return (0.003 + raw * 0.022) * valley;
}

// Zeflux Nordic-Chromatic altitude emission spectrum
vec3 polarEmissionColor(
  float altFrac,
  float lateralT,
  float beatE,
  float vocalE,
  vec3 cCyan,
  vec3 cViolet,
  vec3 cRose,
  vec3 cEmber
) {
  vec3 lowerRim = mix(cCyan, cViolet, sstep(0.03, 0.30, altFrac));
  vec3 midVeil  = mix(lowerRim, cRose, sstep(0.24, 0.68, altFrac + vocalE * 0.08));
  return mix(
    midVeil,
    mix(cRose, cEmber, 0.56 + 0.36 * beatE),
    sstep(0.56, 1.00, altFrac) * (0.48 + 0.32 * lateralT + 0.30 * beatE)
  );
}

// True 3D horizontal-plane volumetric raymarch of tall sweeping Polar Aurora curtains
vec4 marchPolarAurora(
  vec3 ro,
  vec3 rd,
  float jitter,
  bool isWater,
  mat2 rotTime,
  float timeS,
  float barkX,
  float lateralBase,
  float subE,
  float vocalE,
  float beatE,
  float rmsE,
  vec3 cCyan,
  vec3 cViolet,
  vec3 cRose,
  vec3 cEmber
) {
  vec3 colAcc = vec3(0.0);
  float densityAcc = 0.0;
  float avgR = 0.0;

  float fSteps = isWater
    ? ((uQuality < 0.8) ? 6.0 : 8.0)
    : ((uQuality < 0.8) ? 9.0 : 14.0);
  float invSteps = 1.0 / fSteps;
  float heightSpan = 1.06 + subE * 0.28 + beatE * 0.15;
  float rdDenom = max(rd.y * 1.90 + 0.34, 0.08);
  vec2 driftXY = vec2(timeS * 0.056, -timeS * 0.032);
  float audioGain = (0.96 + barkX * 0.62 + rmsE * 0.28 + vocalE * 0.28) * invSteps * 4.45;

  for (int i = 0; i < 14; i++) {
    if (float(i) >= fSteps) break;
    float altFrac = (float(i) + jitter) * invSteps;

    // Quadratic altitude spacing concentrates samples on bright ionized lower rim
    float planeY = 0.86 + altFrac * (0.26 + 0.74 * altFrac) * heightSpan;
    float pt = planeY / rdDenom;
    vec3 bpos = ro + rd * pt;

    vec2 pSheet = bpos.zx * 1.15 + driftXY;
    float rCur = triAuroraDensity(pSheet, rotTime);
    avgR = (i == 0) ? rCur : mix(avgR, rCur, 0.52);

    float entrySmooth = sstep(0.0, 0.09, altFrac);
    float lowerU = (altFrac - 0.08) * 5.4;
    float lowerBoost = (0.90 + (1.0 / (1.0 + lowerU * lowerU)) * (1.38 + beatE * 0.80)) * entrySmooth;
    float upFade = (1.0 - altFrac * 0.74) / (1.0 + altFrac * (1.26 - vocalE * 0.28));
    float distFade = 1.0 / (1.0 + pt * pt * 0.0085);

    float lateralT = clamp(lateralBase + altFrac * 0.24, 0.0, 1.0);
    vec3 emitCol = polarEmissionColor(
      altFrac, lateralT, beatE, vocalE, cCyan, cViolet, cRose, cEmber
    );

    float rimU = (altFrac - 0.09) * 7.2;
    float rimFlare = (1.0 / (1.0 + rimU * rimU)) * entrySmooth * (avgR * avgR) * (beatE * 1.18 + vocalE * 0.24);

    float w = upFade * distFade * audioGain;
    colAcc += (emitCol * (avgR * lowerBoost) + cEmber * rimFlare) * w;
    densityAcc += avgR * entrySmooth * w;
  }

  float horizonClear = sstep(0.004, 0.12, rd.y);
  float zenithCalm = sstep(0.66, 0.22, rd.y);
  float mask = horizonClear * (0.14 + 0.86 * zenithCalm);
  return vec4(colAcc * mask, densityAcc * mask);
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 fragXY = vUv * res;
  vec2 uv = vUv;
  float aspect = res.x / max(res.y, 1.0);

  // Horizon sits at 30% from bottom: 70% volumetric polar sky, 30% mirror lake
  float horizonY = 0.30 + uMouse.y * 0.018 * uMotionScale;
  vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - horizonY);

  float subE   = clamp(uSubBass, 0.0, 1.0);
  float vocalE = clamp(uVocal, 0.0, 1.0);
  float rmsE   = clamp(uRms, 0.0, 1.0);
  float beatE  = clamp(uBeat, 0.0, 1.0);

  vec3 cViolet = mix(ELECTRIC_VIOLET, COBALT_SPARK, 0.35);
  vec3 cEmber  = EMBER_ORANGE;
  vec3 cRose   = ROSE_HARM;
  vec3 cCyan   = mix(NORDIC_TEAL, ICE_CYAN, 0.42);

  float timeS = uTime * 0.60 * uMotionScale;
  mat2 rotTime = rot2(timeS * 0.22);
  float jitter = ign(fragXY + vec2(fract(uTime * 0.17) * 19.0, 0.0));

  bool isWater = p.y < 0.0;
  float waterDepth = max(-p.y, 0.0);

  float barkU = clamp(abs(uv.x - 0.5) * 1.85, 0.0, 1.0);
  float barkX = sampleBark(barkU);

  // Cinematic camera yaw + smooth interactive cursor look-around
  float yaw = sin(uTime * 0.055 * uMotionScale) * 0.08 + uMouse.x * 0.16 * uMotionScale;
  mat2 yawMat = rot2(yaw);
  vec3 ro = vec3(uMouse.x * 0.25 * uMotionScale, 0.0, -6.7);

  vec3 rd;
  float rippleShimmer = 0.0;
  if (isWater) {
    float wz = 0.22 / (waterDepth + 0.036);
    float wt = uTime * 0.62 * uMotionScale;
    float rip1 = sin(p.x * 16.0 + wz * 2.6 - wt * 1.45) * cos(p.x * 8.8 - wz * 1.7 + wt * 0.92);
    float rip2 = sin(p.x * 36.0 - wz * 5.2 + wt * 2.15);
    float ripEnv = sstep(0.0, 0.085, waterDepth);
    // Subtle pointer wake ripple on the mirror lake
    float lakeDx = p.x - uMouse.x * aspect * 0.5;
    float cursorLake = exp(-(lakeDx * lakeDx) * 5.5) * uHover * 0.003;
    float ripAmp = (0.0038 + subE * 0.0052 + beatE * 0.0024 + cursorLake) * ripEnv;
    float rx = p.x + (rip1 * 0.70 + rip2 * 0.30) * ripAmp * 2.4;
    float ry = waterDepth * 1.05 + (rip1 * 0.65 + rip2 * 0.35) * ripAmp;
    rd = normalize(vec3(rx, ry + 0.036, 1.32));
    rippleShimmer = (rip1 * 0.5 + 0.5) * ripEnv;
  } else {
    rd = normalize(vec3(p.x, p.y + 0.036, 1.32));
  }
  rd.xz = yawMat * rd.xz;

  float lateralBase = 0.5 + 0.5 * sin(rd.x * 2.8 - timeS * 0.24);

  vec4 auroraRes = marchPolarAurora(
    ro, rd, jitter, isWater, rotTime, timeS, barkX, lateralBase,
    subE, vocalE, beatE, rmsE, cCyan, cViolet, cRose, cEmber
  );
  vec3 auroraRgb = auroraRes.rgb * mix(0.85, 1.0, uMorph);
  float auroraDen = auroraRes.a;

  float ridgeH = horizonRidgeHeight(p.x);
  float ridgeMask = isWater
    ? (1.0 - sstep(-0.003, 0.005, waterDepth - ridgeH * 0.85))
    : (1.0 - sstep(-0.0025, 0.0035, p.y - ridgeH));

  // =========================================================================
  // ATMOSPHERE 1 & 2: OBSIDIAN CINEMA & DARK GLASS POLAR NIGHT
  // =========================================================================
  vec3 colDark = OBSIDIAN;
  if (uDarkT > 0.001) {
    float skyGrad = sstep(0.0, 0.68, max(abs(p.y), 0.0));
    vec3 horizonMist = mix(
      mix(vec3(0.016, 0.028, 0.048), vec3(0.026, 0.042, 0.078), uGlassT),
      mix(cCyan, cViolet, 0.55) * (0.12 + uGlassT * 0.05),
      0.30 + rmsE * 0.18
    );
    vec3 zenithCol = mix(OBSIDIAN, DARK_GLASS_BASE, uGlassT);
    vec3 skyDark = mix(horizonMist, zenithCol, pow(max(skyGrad, 0.0001), 0.58));

    // Sub-pixel twinkling micro-starfield in clear upper sky
    if (!isWater && p.y > 0.02 && auroraDen < 0.72) {
      vec2 starUv = vec2(atan(rd.x, rd.z), asin(clamp(rd.y, -1.0, 1.0)));
      vec3 starsA = sampleStarLayer(starUv, 66.0, 0.956, uTime * uMotionScale);
      vec3 starsB = (uQuality >= 0.8)
        ? sampleStarLayer(starUv + vec2(1.7, 2.3), 124.0, 0.968, uTime * 1.15 * uMotionScale)
        : vec3(0.0);
      float starVis = sstep(0.02, 0.20, p.y) * (1.0 - clamp(auroraDen * 1.38, 0.0, 1.0));
      skyDark += (starsA * 1.02 + starsB * 0.66) * starVis;
    }

    float peakA = max(max(auroraRgb.r, auroraRgb.g), auroraRgb.b);
    vec3 richAurora = auroraRgb * (1.44 / (1.0 + peakA * 0.56));
    vec3 sceneDark = skyDark + richAurora * (1.0 + vocalE * 0.18 + uGlassT * 0.08);

    if (isWater) {
      float fresnelWater = mix(0.48, 0.15, sstep(0.0, 0.28, waterDepth));
      vec3 lakeBase = zenithCol * 0.92 + vec3(0.005, 0.008, 0.016);
      sceneDark = lakeBase + sceneDark * fresnelWater * (0.85 + 0.30 * rippleShimmer);
      float horGlint = exp(-waterDepth * 90.0) * (0.18 + rmsE * 0.15 + beatE * 0.10);
      sceneDark += mix(cCyan, CHALK, 0.35) * horGlint;
      sceneDark = mix(sceneDark, zenithCol * 0.72, ridgeMask * 0.72);
    } else {
      vec3 ridgeCol = zenithCol * 0.84 + vec3(0.005, 0.008, 0.014);
      sceneDark = mix(sceneDark, ridgeCol, ridgeMask);
    }

    colDark = filmicTone(sceneDark * 1.12);
    float dl = dot(colDark, vec3(0.2126, 0.7152, 0.0722));
    colDark = mix(vec3(dl), colDark, 1.18);
    float vig = sstep(1.44, 0.28, length((uv - vec2(0.5, 0.54)) * vec2(1.05, 1.08)));
    colDark *= (0.72 + 0.28 * vig);
    float bottomBed = sstep(0.0, 0.16, uv.y);
    colDark = mix(zenithCol, colDark, 0.50 + 0.50 * bottomBed);
  }

  // =========================================================================
  // ATMOSPHERE 3: EDITORIAL LIGHT (Nordic Dawn Prism Curtains on Eggshell)
  // =========================================================================
  vec3 colLight = EGGSHELL;
  if (uDarkT < 0.999) {
    float skyGrad = sstep(0.0, 0.72, max(abs(p.y), 0.0));
    vec3 dawnMist = mix(WARM_TAUPE, mix(EGGSHELL, cEmber, 0.06), 0.52);
    vec3 bgL = mix(dawnMist, EGGSHELL, pow(max(skyGrad, 0.0001), 0.55));

    float auroraPeak = max(max(auroraRgb.r, auroraRgb.g), auroraRgb.b);
    if (auroraPeak > 0.004) {
      vec3 pureHue = auroraRgb / max(auroraPeak, 0.001);
      vec3 jewelHue = pow(clamp(pureHue, vec3(0.0001), vec3(1.0)), vec3(1.24)) * 0.88;
      float veilAlpha = clamp(1.0 - exp(-auroraPeak * 2.30), 0.0, 0.86);
      float lightWeight = isWater
        ? veilAlpha * mix(0.46, 0.16, sstep(0.0, 0.28, waterDepth))
        : veilAlpha;
      bgL = mix(bgL, jewelHue, lightWeight);
    }

    if (isWater) {
      bgL = mix(bgL, WARM_TAUPE, 0.18 + 0.10 * (1.0 - rippleShimmer));
      float horLine = exp(-waterDepth * 105.0) * 0.26;
      bgL = mix(bgL, vec3(0.76, 0.73, 0.70), horLine);
      bgL = mix(bgL, vec3(0.81, 0.79, 0.76), ridgeMask * 0.36);
      float bottomBedL = sstep(0.0, 0.16, uv.y);
      bgL = mix(EGGSHELL, bgL, 0.46 + 0.54 * bottomBedL);
    } else {
      bgL = mix(bgL, vec3(0.81, 0.79, 0.76), ridgeMask * 0.48);
    }
    colLight = bgL;
  }

  vec3 col = mix(colLight, colDark, uDarkT);
  col += filmGrain(fragXY, uTime) * mix(0.005, 0.018, uDarkT);

  gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), uAlpha);
}
`;
