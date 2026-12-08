// SHADER 1: Resonant Chromatic Orb — Blown Liquid-Crystal Glass Optics
// Raymarched convex liquid SDF sphere with analytical sub-pixel silhouette AA,
// dual-depth domain-warped ridged curl silk caustics in Zeflux's jewel palette,
// curved Leica studio softbox reflections, physical Fresnel shell, RGB chromatic
// dispersion, cursor gravity/refraction warp, and Tri-Atmosphere morph.

import { SHADER_COMMON_GLSL } from './common.glsl';

export const ORB_FRAGMENT_SHADER = /* glsl */ `
${SHADER_COMMON_GLSL}

float orbDisp(vec3 p, vec3 cursorDir, float velMag) {
  float t = uTime * 0.42 * uMotionScale;
  vec3 q = normalize(p + vec3(1e-5));
  q.xz = rot2(t * 0.30 + uMouse.x * 0.42) * q.xz;
  q.xy = rot2(t * 0.17 - uMouse.y * 0.30) * q.xy;

  float h1 = sin(q.x * 2.15 + t * 0.85) * cos(q.y * 1.92 - t * 0.62);
  float h2 = sin(q.z * 2.30 - t * 0.70) * cos(q.x * 1.72 + q.y * 1.58 + t * 0.48);
  // On mobile (uQuality < 0.8), replace per-step 3D simplex with smooth analytic harmonic
  float h3 = (uQuality >= 0.8)
    ? snoise3(q * 0.74 + vec3(t * 0.28, -t * 0.22, t * 0.24))
    : sin(q.y * 2.35 + q.z * 1.75 + t * 0.58) * 0.72;

  // Smooth magnetic cursor gravity bulge on the liquid-crystal meniscus
  float cursorAlign = max(dot(normalize(p + vec3(1e-5)), cursorDir), 0.0001);
  float gravityPull = pow(cursorAlign, 3.2) * (0.018 + velMag * 0.028) * uHover * uMotionScale;

  float amp = 0.015
    + clamp(uSubBass, 0.0, 1.0) * 0.024
    + clamp(uMid, 0.0, 1.0) * 0.012
    + clamp(uBeat, 0.0, 1.0) * 0.010;
  return (h1 * 0.42 + h2 * 0.32 + h3 * 0.26) * amp + gravityPull;
}

float orbBaseRadius() {
  float morphScale = mix(0.92, 1.0, uMorph);
  return (0.565
    + clamp(uSubBass, 0.0, 1.0) * 0.040
    + clamp(uBeat, 0.0, 1.0) * 0.022
    + 0.008 * sin(uTime * 1.05 * uMotionScale)) * morphScale;
}

float mapOrb(vec3 p, vec3 cursorDir, float velMag) {
  return length(p) - orbBaseRadius() - orbDisp(p, cursorDir, velMag);
}

vec3 calcNormal(vec3 p, vec3 cursorDir, float velMag) {
  const float e = 0.0018;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapOrb(p + k.xyy * e, cursorDir, velMag)
    + k.yyx * mapOrb(p + k.yyx * e, cursorDir, velMag)
    + k.yxy * mapOrb(p + k.yxy * e, cursorDir, velMag)
    + k.xxx * mapOrb(p + k.xxx * e, cursorDir, velMag)
  );
}

// High-definition ridged curl liquid-crystal caustic filament field
vec3 sampleCrystalCaustics(
  vec3 pos,
  vec3 refDir,
  float disp,
  vec3 cViolet,
  vec3 cEmber,
  vec3 cRose,
  vec3 cCyan
) {
  float t = uTime * 0.40 * uMotionScale;
  float vocalE = clamp(uVocal, 0.0, 1.0);
  float beatE  = clamp(uBeat, 0.0, 1.0);
  float midE   = clamp(uMid, 0.0, 1.0);
  float trebE  = clamp(uTreble, 0.0, 1.0);

  vec3 wFront = pos * 1.12 + refDir * (0.44 + uHover * 0.06);
  wFront.xz = rot2(t * 0.26 + uMouse.x * 0.35) * wFront.xz;

  vec3 wDeep = pos * 1.48 + refDir * 0.96;
  wDeep.xy = rot2(-t * 0.20 + uMouse.y * 0.28) * wDeep.xy;

  float curl1 = snoise3(wFront * 1.06 + vec3(t * 0.22, -t * 0.17, t * 0.19));
  float curl2 = snoise3(wFront * 1.16 + vec3(3.7 - t * 0.18, t * 0.23, -2.1));
  vec3 warp = vec3(curl1, curl2, -curl1 * 0.6 + curl2 * 0.6) * (0.44 + midE * 0.22);

  vec3 pVein = wFront * 1.28 + warp;
  vec3 dispV = vec3(disp * 0.28, -disp * 0.14, disp * 0.16);
  float nG = snoise3(pVein + vec3(t * 0.20, -t * 0.16, 0.0));
  float nR = (uQuality >= 0.8)
    ? snoise3(pVein + dispV + vec3(t * 0.20, -t * 0.16, 0.0))
    : nG + disp * 0.34 * cos(pVein.x * 2.1 + t * 0.4);
  float nB = (uQuality >= 0.8)
    ? snoise3(pVein - dispV + vec3(t * 0.20, -t * 0.16, 0.0))
    : nG - disp * 0.34 * sin(pVein.y * 2.1 - t * 0.4);

  float ridgeWarm = pow(max(1.0 - abs(nR), 0.0001), 6.0);
  float ridgeCore = pow(max(1.0 - abs(nG), 0.0001), 6.5);
  float ridgeCool = pow(max(1.0 - abs(nB), 0.0001), 6.0);

  // Secondary crisp internal crystal refraction veil along deep back-wall
  float nMicro = (uQuality >= 0.8)
    ? snoise3(wDeep * 1.66 - warp * 1.12 + vec3(-t * 0.24, t * 0.20, t * 0.16))
    : sin(wDeep.x * 3.1 - warp.y * 2.2 - t * 0.5) * cos(wDeep.y * 2.8 + warp.x * 2.0 + t * 0.42);
  float microVein = pow(max(1.0 - abs(nMicro), 0.0001), 7.6);

  // Flowing optical interference silk folds inside the blown-glass volume
  float foldPhase = wFront.y * 3.85 - wFront.x * 2.2 + nG * 2.75 - t * 0.58;
  float silkWave = pow(max(0.5 + 0.5 * sin(foldPhase), 0.0001), 4.0);

  float specIdx = clamp(
    0.45
    + 0.43 * sin(curl1 * 1.7 + pos.x * 1.55 - pos.y * 1.0 - t * 0.26)
    + (vocalE * 0.16 + beatE * 0.12) * (0.5 + 0.5 * nMicro),
    0.0,
    1.0
  );
  vec3 streamCol  = spectralRamp(specIdx, cViolet, cEmber, cRose);
  vec3 hotVeinCol = spectralRamp(clamp(specIdx + 0.26, 0.0, 1.0), cViolet, cEmber, cRose);
  vec3 coolAccent = mix(cViolet, cCyan, 0.44 + uGlassT * 0.18);

  vec3 veinsLit = (
    cEmber * ridgeWarm * 0.78
    + mix(streamCol, CHALK, 0.40) * ridgeCore * 1.28
    + coolAccent * ridgeCool * 0.82
  ) * (0.98 + vocalE * 0.42 + beatE * 0.40);

  vec3 ambientVol = streamCol * (0.16 + 0.44 * sstep(-0.25, 0.78, curl1));
  vec3 microLit = mix(hotVeinCol, vec3(1.0, 0.96, 0.92), 0.42) * microVein * (1.05 + beatE * 0.48 + trebE * 0.35);
  vec3 silkLit = mix(coolAccent, hotVeinCol, 0.5 + 0.5 * curl2) * silkWave * (0.52 + trebE * 0.26);

  return ambientVol + veinsLit + microLit + silkLit;
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 fragXY = vUv * res;
  vec2 uv = vUv;
  float minDim = min(res.x, res.y);
  vec2 p = (fragXY - 0.5 * res) / minDim;

  // Responsive framing: gallery focal pocket on desktop, centered crown on mobile
  float isWide = sstep(1.10, 1.48, res.x / res.y);
  vec2 anchor = vec2(mix(0.0, 0.27, isWide), mix(0.14, 0.075, isWide));
  vec2 parallax = uMouse * vec2(0.040, 0.028) * uMotionScale;
  vec2 pOrb = p - anchor - parallax * 0.55;

  float velMag = clamp(length(uVelocity) * 1.8, 0.0, 1.0);
  vec3 cursorDir = normalize(vec3(uMouse.x * 0.95, uMouse.y * 0.95, 0.85));

  vec3 cViolet = mix(ELECTRIC_VIOLET, COBALT_SPARK, 0.32);
  vec3 cEmber  = EMBER_ORANGE;
  vec3 cRose   = ROSE_HARM;
  vec3 cCyan   = ICE_CYAN;

  float dist2D = length(pOrb);
  float breath = 1.0 + uSubBass * 0.16 + uBeat * 0.09;

  float haloAngle = atan(pOrb.y, pOrb.x + 1e-6) + uTime * 0.22 * uMotionScale;
  vec3 haloTint = mix(cViolet, cEmber, 0.5 + 0.5 * sin(haloAngle));
  haloTint = mix(haloTint, cRose, 0.34 * (0.5 + 0.5 * cos(haloAngle * 1.6 - uTime * 0.28 * uMotionScale)));
  haloTint = mix(haloTint, cCyan, 0.20 * (0.5 + 0.5 * sin(haloAngle * 2.1 + uTime * 0.19 * uMotionScale)));

  // Subtle concentric harmonic ripple radiating behind the orb
  float barkRing = sampleBark(fract(haloAngle / 6.2831853 + 0.5));
  float ripD = (dist2D - (0.37 + uSubBass * 0.035 + barkRing * 0.018)) * 22.0;
  float rippleWave = exp(-(ripD * ripD));

  // --- Atmosphere A: Editorial Light (Warm Archival Eggshell #f6f4ef) ---
  float lightHalo = exp(-dist2D * dist2D * (8.2 / breath)) * (0.14 + uRms * 0.09 + uBeat * 0.06);
  float lightShadow = exp(-length((pOrb - vec2(0.0, -0.31)) * vec2(1.65, 5.2)) * 5.6) * 0.075;
  vec3 bgLight = EGGSHELL;
  bgLight = mix(bgLight, mix(EGGSHELL, haloTint, 0.45), lightHalo);
  bgLight = mix(bgLight, mix(EGGSHELL, cViolet, 0.35), rippleWave * 0.07);
  bgLight -= vec3(0.055, 0.060, 0.075) * lightShadow;

  // --- Atmosphere B & C: Obsidian Cinema (#090a0c) & Dark Glass (#0c0f16) ---
  float darkGlow = exp(-dist2D * dist2D * (6.2 / breath)) * (0.32 + uRms * 0.28 + uBeat * 0.20);
  float darkWide = exp(-dist2D * dist2D * 1.85) * (0.10 + uSubBass * 0.10);
  vec3 darkBase = mix(OBSIDIAN, darkGlassBackdrop(uv, cViolet, cCyan, cEmber, uRms), uGlassT);
  vec3 bgDark = darkBase
    + haloTint * darkGlow * (1.0 + uGlassT * 0.14)
    + mix(cViolet, cRose, 0.42) * darkWide
    + mix(cCyan, cEmber, 0.45) * rippleWave * (0.09 + uBeat * 0.08);

  vec3 bg = mix(bgLight, bgDark, uDarkT);

  // Architectural gallery camera with subtle cursor orbit parallax
  vec3 ro = vec3(-uMouse.x * 0.22 * uMotionScale, -uMouse.y * 0.16 * uMotionScale, 4.85);
  vec3 rd = normalize(vec3(pOrb, -2.32));

  float baseR = orbBaseRadius();
  float pxWorld = (4.85 - baseR) / (2.32 * minDim);

  // Analytic bounding sphere early-out
  float boundR = 0.90;
  float bDot = dot(ro, rd);
  float cDot = dot(ro, ro) - boundR * boundR;
  float disc = bDot * bDot - cDot;

  vec3 col = bg;

  if (disc > 0.0) {
    float tNear = max(0.0, -bDot - sqrt(disc));
    float tFar = -bDot + sqrt(disc);
    float t = tNear;
    float minD = 999.0;
    bool hit = false;

    float stepRelax = (uQuality >= 0.8) ? 0.52 : 0.62;
    for (int i = 0; i < 58; i++) {
      if (uQuality < 0.8 && i >= 36) break;
      vec3 pos = ro + rd * t;
      float d = mapOrb(pos, cursorDir, velMag);
      minD = min(minD, d);
      if (d < 0.0012) {
        hit = true;
        break;
      }
      t += d * stepRelax;
      if (t > tFar) {
        break;
      }
    }

    // Outer diffraction corona
    float corona = exp(-max(minD, 0.0) * 30.0) * (0.28 + uBeat * 0.44 + uRms * 0.22 + velMag * 0.16);
    vec3 coronaCol = spectralRamp(0.5 + 0.5 * sin(haloAngle + 0.7), cViolet, cEmber, cRose);
    vec3 bgWithCorona = mix(bg, mix(bg, coronaCol, 0.42), corona * (1.0 - uDarkT) * 0.46);
    bgWithCorona += coronaCol * corona * uDarkT * (0.80 + uGlassT * 0.16);

    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 N = calcNormal(pos, cursorDir, velMag);
      vec3 V = -rd;
      vec3 R = reflect(rd, N);
      float ndotv = clamp(dot(N, V), 0.0, 1.0);

      // Physical crystal Fresnel shell & sharp glass bevel
      float fresShell = pow(max(1.0 - ndotv, 0.0001), 4.2);
      float rimBevel  = pow(max(1.0 - ndotv, 0.0001), 10.0);

      // Beat + cursor-velocity chromatic RGB dispersion
      float disp = 0.060 + uBeat * 0.24 + uTreble * 0.09 + velMag * 0.14;
      vec3 refG = refract(rd, N, 0.72);
      vec3 internalCaustic = sampleCrystalCaustics(pos, refG, disp, cViolet, cEmber, cRose, cCyan);

      // Curved Leica skylight architectural studio softbox reflection
      vec3 sbDir = normalize(vec3(-0.44 + uMouse.x * 0.18, 0.68 + uMouse.y * 0.14, 0.58));
      vec3 sbRight = normalize(cross(vec3(0.0, 1.0, 0.0), sbDir));
      vec3 sbUp = normalize(cross(sbDir, sbRight));
      float sbU = dot(R, sbRight);
      float sbV = dot(R, sbUp);
      float sbZ = dot(R, sbDir);
      float sbArc = length(vec2(sbU * 1.62, (sbV + sbU * sbU * 0.46) * 6.2));
      float studioSoftbox = sstep(0.35, 0.20, sbArc) * sstep(0.45, 0.80, sbZ);

      // Opposite crisp bounce rim
      vec3 sb2Dir = normalize(vec3(0.66 - uMouse.x * 0.12, -0.44, 0.60));
      float specBounce = pow(max(dot(R, sb2Dir), 0.0001), 72.0);

      // Diamond pinpoint glint
      vec3 L1 = normalize(vec3(-0.48 + uMouse.x * 0.20, 0.72 + uMouse.y * 0.12, 0.66));
      float specDiamond = pow(max(dot(R, L1), 0.0001), 200.0);
      float diff1 = max(dot(N, L1), 0.0);

      // Chromatic RGB prism dispersion bevel
      float prR = pow(max(1.0 - max(dot(N, normalize(V + vec3(disp * 0.22, 0.0, 0.0))), 0.0), 0.0001), 4.2);
      float prG = fresShell;
      float prB = pow(max(1.0 - max(dot(N, normalize(V - vec3(disp * 0.22, 0.0, 0.0))), 0.0), 0.0001), 4.2);
      vec3 prismRim = vec3(prR, prG, prB);
      vec3 rimCol = spectralRamp(0.5 + 0.5 * N.x + uBeat * 0.18, cViolet, cEmber, cRose);
      rimCol = mix(rimCol, cCyan, uGlassT * 0.22 * (0.5 + 0.5 * N.y));

      // --- Editorial Light: Refractive Dichroic Glass Sphere on Warm Eggshell ---
      vec3 lightCaustic = internalCaustic / (vec3(1.0) + internalCaustic * 0.58);
      vec3 lightGlassCore = mix(vec3(0.93, 0.95, 0.99), lightCaustic * 1.32, 0.74 + uRms * 0.14);
      vec3 orbLight = lightGlassCore * (0.90 + 0.12 * diff1);
      orbLight = mix(orbLight, spectralRamp(0.5 + 0.5 * N.y, cViolet, cEmber, cRose), fresShell * 0.64);
      orbLight = mix(orbLight, mix(vec3(0.08, 0.10, 0.26), rimCol, 0.68), rimBevel * 0.58);
      orbLight += vec3(1.0, 0.996, 0.988) * (studioSoftbox * 0.80 + specDiamond * 1.08);
      orbLight += mix(cEmber, cRose, 0.45) * specBounce * 0.45;
      orbLight += prismRim * (0.14 + uBeat * 0.26 + velMag * 0.14);
      vec3 lightOver = max(orbLight - vec3(0.87), vec3(0.0));
      orbLight -= lightOver * 0.42;

      // --- Obsidian Cinema & Dark Glass: Smoked Liquid-Crystal Jewel Orb ---
      vec3 smokedGlass = mix(vec3(0.012, 0.014, 0.034), vec3(0.024, 0.036, 0.072), uGlassT);
      float depthMix = (0.22 + uGlassT * 0.10) + (0.78 - uGlassT * 0.10) * pow(max(1.0 - ndotv * 0.54, 0.0001), 1.48);
      vec3 orbDark = mix(smokedGlass, internalCaustic * (1.06 + uRms * 0.44 + uGlassT * 0.10), depthMix);
      orbDark += rimCol * fresShell * (1.45 + uVocal * 0.48 + uBeat * 0.56);
      orbDark += prismRim * (0.34 + uBeat * 0.72 + velMag * 0.32);
      orbDark += CHALK * (studioSoftbox * 0.88 + specDiamond * 1.32);
      orbDark += mix(cEmber, cRose, 0.38) * specBounce * 0.70;
      orbDark += mix(rimCol, CHALK, 0.50) * rimBevel * (0.92 + uGlassT * 0.22);
      orbDark = filmicTone(orbDark);
      float dl = dot(orbDark, vec3(0.2126, 0.7152, 0.0722));
      orbDark = mix(vec3(dl), orbDark, 1.12);

      vec3 orbCol = mix(orbLight, orbDark, uDarkT);

      // Analytical sub-pixel silhouette anti-aliasing
      float rimWorldDist = 0.5 * baseR * ndotv * ndotv;
      float edgeAA = sstep(0.0, pxWorld * 1.45, rimWorldDist);
      col = mix(bgWithCorona, orbCol, edgeAA);
    } else {
      col = bgWithCorona;
    }
  }

  float vig = sstep(1.42, 0.28, length((uv - 0.5) * vec2(1.10, 1.0)));
  col *= mix(1.0, 0.76 + 0.24 * vig, uDarkT * (1.0 - uGlassT * 0.35));
  col += filmGrain(fragXY, uTime) * mix(0.005, 0.018, uDarkT);

  gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), uAlpha);
}
`;
