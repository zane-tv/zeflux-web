// SHADER 2: Silk Harmonic Ribbon — Flowing Multi-Layered 3D Specular Silk
// 7 Bark-mapped translucent twisted silk harmonic ribbons sweeping edge-to-edge
// with velvet specular rim lighting, woven satin shimmer, interactive cursor eddy
// turbulence, mid/treble wave harmonics, and Tri-Atmosphere morph.

import { SHADER_COMMON_GLSL } from './common.glsl';

export const SILK_FRAGMENT_SHADER = /* glsl */ `
${SHADER_COMMON_GLSL}

float getStrandEnergy(int idx) {
  if (idx == 0) return max(uSubBass, sampleBark(0.06));
  if (idx == 1) return max(uBass,    sampleBark(0.18));
  if (idx == 2) return max(uMid * 0.9, sampleBark(0.32));
  if (idx == 3) return max(uMid,     sampleBark(0.48));
  if (idx == 4) return max(uVocal,   sampleBark(0.64));
  if (idx == 5) return max(uTreble,  sampleBark(0.80));
  return max(uTreble * 0.8 + uRms * 0.4, sampleBark(0.92));
}

void main() {
  vec2 res = max(uResolution, vec2(1.0));
  vec2 fragXY = vUv * res;
  vec2 uv = vUv;
  float x = uv.x * 2.0 - 1.0;
  float y = (uv.y * 2.0 - 1.0) * 0.94;

  vec3 cViolet = mix(ELECTRIC_VIOLET, COBALT_SPARK, 0.28);
  vec3 cEmber  = EMBER_ORANGE;
  vec3 cRose   = ROSE_HARM;
  vec3 cCyan   = ICE_CYAN;

  // Interactive cursor eddy turbulence & parting wave
  vec2 cursorPos = vec2(uMouse.x, uMouse.y * 0.94);
  vec2 toCursor = vec2(x, y) - cursorPos;
  float cursorDist = length(toCursor);
  float cursorInfluence = exp(-cursorDist * cursorDist * 3.8) * uHover * uMotionScale;
  float velMag = clamp(length(uVelocity) * 2.0, 0.0, 1.0);
  float eddySwirl = sin(cursorDist * 7.5 - uTime * 3.2 * uMotionScale) * cursorInfluence * (0.11 + velMag * 0.14);
  float eddyLift = (toCursor.y) * cursorInfluence * (0.22 + velMag * 0.20);

  // Horizontal gallery feathering
  float envX = pow(max(sstep(1.08, 0.12, abs(x)), 0.0001), 1.12);
  float vocalLift = 1.0 + uVocal * 0.68 + uBeat * 0.28;
  float shimmerVel = 1.0 + uTreble * 1.40 + uMid * 0.65;
  float t = uTime * uMotionScale;

  // Base Tri-Atmosphere backdrop
  float centerGlow = exp(-(y * y * 3.8 + x * x * 1.1));
  vec3 bgLight = mix(EGGSHELL, mix(EGGSHELL, cViolet, 0.055), centerGlow);
  vec3 darkBase = mix(OBSIDIAN, darkGlassBackdrop(uv, cViolet, cCyan, cEmber, uRms), uGlassT);
  vec3 bgDark = darkBase + mix(cViolet, cRose, 0.45) * centerGlow * (0.16 + uRms * 0.16 + uGlassT * 0.06);

  vec3 lightAccum = bgLight;
  vec3 darkAccum = bgDark;

  float maxStrandIdx = (uQuality < 0.8) ? 4.0 : 6.0;
  for (int i = 0; i < 7; i++) {
    if (uQuality < 0.8 && i >= 5) break;
    float fi = float(i);
    float normI = fi / maxStrandIdx;
    float isOvertone = (i == 6) ? 0.68 : 1.0;
    float depthFade = mix(0.76, 1.08, normI); // subtle 3D parallax depth from back to front strands
    float energy = (0.20 + getStrandEnergy(i) * 0.92) * isOvertone;

    float freq1 = 1.42 + fi * 0.34;
    float freq2 = 2.82 + fi * 0.50;
    float phase = t * (0.56 + fi * 0.105) * (0.85 + 0.15 * shimmerVel) + fi * 1.22;

    float baseOffset = (normI - 0.5) * 0.40 + (uMouse.y * 0.07 * (normI - 0.35) * uMotionScale);
    float amp = (0.095 + energy * 0.25) * envX * vocalLift * mix(0.88, 1.0, uMorph);

    // Phase-locked multi-harmonic ribbon spine + subtle 2D simplex silk flow (trimmed on mobile)
    float flowNoise = (uQuality >= 0.8)
      ? snoise2(vec2(x * 1.15 + t * 0.16, fi * 1.73 - t * 0.12)) * 0.14
      : sin(x * 2.1 + t * 0.42 + fi * 1.73) * cos(x * 1.35 - t * 0.31) * 0.11;
    float w1 = sin(x * freq1 * 2.08 + phase) * 0.58
      + sin(x * freq2 * 1.88 - phase * 0.74 + fi) * 0.28
      + cos(x * 6.0 + t * 2.05 * shimmerVel + fi * 2.0) * (0.045 + uTreble * 0.095)
      + flowNoise;
    float y1 = baseOffset + w1 * amp + eddyLift * (0.45 + 0.55 * normI) + eddySwirl * sin(fi + 1.2);

    // Twisted trailing silk hem creating organic 3D ribbon folds
    float twistWidth = (0.040 + energy * 0.076 + uVocal * 0.036 + cursorInfluence * 0.038) * envX;
    float twistPhase = x * (freq1 * 1.45 + 0.92) - phase * 0.64 + fi * 1.75 + eddySwirl * 3.5;
    float y2 = y1 + sin(twistPhase) * twistWidth;

    float yMin = min(y1, y2);
    float yMax = max(y1, y2);
    float span = max(yMax - yMin, 0.008);

    // Silk satin body fill with velvet Fresnel fold lighting
    float inside = sstep(yMin - 0.008, yMin + 0.004, y) * (1.0 - sstep(yMax - 0.004, yMax + 0.008, y));
    float edgePos = clamp((y - yMin) / span, 0.0, 1.0);
    float silkFold = pow(max(abs(edgePos - 0.5) * 2.0, 0.0001), 1.32);
    float velvetSpec = pow(max(1.0 - abs(edgePos - 0.26) * 2.2, 0.0001), 3.6) * (0.45 + 0.55 * abs(cos(twistPhase)));
    float weave = 0.88 + 0.12 * sin(x * 46.0 + y * 26.0 - t * 3.4 + fi * 3.0);
    float veilAlpha = inside * (0.14 + 0.30 * silkFold + 0.22 * velvetSpec) * weave * (0.62 + energy * 0.56) * envX * isOvertone * depthFade;

    // Razor-sharp optical core filaments along both silk hems + soft velvet bloom
    float d1 = abs(y - y1);
    float d2 = abs(y - y2);
    float core1 = exp(-d1 * (155.0 - uBeat * 34.0)) * (0.88 + energy * 0.78) * isOvertone * depthFade;
    float core2 = exp(-d2 * 195.0) * (0.46 + energy * 0.38) * isOvertone * depthFade;
    float bloom = exp(-d1 * 20.0) * (0.16 + energy * 0.24 + uBeat * 0.15 + cursorInfluence * 0.18) * envX * isOvertone;

    // Zeflux chromatic progression across strands & horizontal sweep
    float gradT = clamp(normI * 0.66 + (x * 0.5 + 0.5) * 0.38, 0.0, 1.0);
    vec3 strandCol = spectralRamp(gradT, cViolet, cEmber, cRose);
    // Subtle Ice Cyan iridescent velvet highlight on upper strands & cursor wake
    float cyanSheen = (0.18 * (1.0 - normI) + cursorInfluence * 0.32 + uGlassT * 0.14) * velvetSpec;
    strandCol = mix(strandCol, cCyan, clamp(cyanSheen, 0.0, 0.55));

    // Editorial Light: rich translucent calligraphy ink-silk on warm Eggshell
    vec3 inkCol = mix(strandCol * 0.82, vec3(0.08, 0.09, 0.16), 0.15 * (1.0 - abs(normI - 0.5) * 2.0));
    float lightOpacity = clamp(veilAlpha * 0.88 + core1 * 0.75 + core2 * 0.38 + bloom * 0.20, 0.0, 0.90);
    lightAccum = mix(lightAccum, inkCol, lightOpacity);
    lightAccum = mix(lightAccum, strandCol, clamp(core1 * 0.48 + velvetSpec * inside * 0.25, 0.0, 0.56));

    // Obsidian & Dark Glass: luminous additive fiber-optic silk ribbons
    darkAccum += strandCol * (veilAlpha * 0.82 + bloom * 0.96);
    darkAccum += mix(strandCol, CHALK, 0.58) * (core1 * 0.80 + core2 * 0.38 + velvetSpec * inside * 0.26);
  }

  darkAccum = filmicTone(darkAccum);
  float dl = dot(darkAccum, vec3(0.2126, 0.7152, 0.0722));
  darkAccum = mix(vec3(dl), darkAccum, 1.10);

  vec3 col = mix(lightAccum, darkAccum, uDarkT);

  float vig = sstep(1.36, 0.26, length((uv - 0.5) * vec2(1.0, 1.06)));
  col *= mix(1.0, 0.78 + 0.22 * vig, uDarkT * (1.0 - uGlassT * 0.35));
  col += filmGrain(fragXY, uTime) * mix(0.006, 0.022, uDarkT);

  gl_FragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), uAlpha);
}
`;
