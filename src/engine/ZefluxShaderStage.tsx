import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { AtmosphereId, VisualizerId, ZefluxShaderStageProps } from '../types/studio';
import { FULLSCREEN_VERTEX_SHADER } from '../shaders/common.glsl';
import { ORB_FRAGMENT_SHADER } from '../shaders/orb.glsl';
import { SILK_FRAGMENT_SHADER } from '../shaders/silk.glsl';
import { AURORA_FRAGMENT_SHADER } from '../shaders/aurora.glsl';
import { renderPulseFrame } from './PulseCanvas';

type WebGLModeId = 'orb' | 'silk' | 'aurora';

const WEBGL_MODES: readonly WebGLModeId[] = ['orb', 'silk', 'aurora'];
const CROSSFADE_DURATION_SEC = 0.35;

interface ShaderUniformMap {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uResolution: THREE.IUniform<THREE.Vector2>;
  uMouse: THREE.IUniform<THREE.Vector2>;
  uVelocity: THREE.IUniform<THREE.Vector2>;
  uHover: THREE.IUniform<number>;
  uDarkT: THREE.IUniform<number>;
  uGlassT: THREE.IUniform<number>;
  uAlpha: THREE.IUniform<number>;
  uMorph: THREE.IUniform<number>;
  uSubBass: THREE.IUniform<number>;
  uBass: THREE.IUniform<number>;
  uMid: THREE.IUniform<number>;
  uVocal: THREE.IUniform<number>;
  uTreble: THREE.IUniform<number>;
  uRms: THREE.IUniform<number>;
  uBeat: THREE.IUniform<number>;
  uMotionScale: THREE.IUniform<number>;
  uSpectrumTex: THREE.IUniform<THREE.DataTexture>;
}

function createUniforms(spectrumTex: THREE.DataTexture): ShaderUniformMap {
  return {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0, 0) },
    uVelocity: { value: new THREE.Vector2(0, 0) },
    uHover: { value: 0 },
    uDarkT: { value: 1 },
    uGlassT: { value: 0 },
    uAlpha: { value: 1 },
    uMorph: { value: 1 },
    uSubBass: { value: 0.2 },
    uBass: { value: 0.25 },
    uMid: { value: 0.22 },
    uVocal: { value: 0.2 },
    uTreble: { value: 0.16 },
    uRms: { value: 0.22 },
    uBeat: { value: 0 },
    uMotionScale: { value: 1 },
    uSpectrumTex: { value: spectrumTex },
  };
}

function cubicEaseInOut(t: number): number {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
}

/**
 * Single shared WebGLRenderer + pure-vector Canvas2D (`Pulse`) interactive stage.
 *
 * - Renders `orb`, `silk`, and `aurora` via custom GLSL shaders on one shared `THREE.WebGLRenderer`.
 * - Renders `pulse` via DPR-scaled pure-vector Canvas2D with zero WebGL draw calls.
 * - Crossfades smoothly over 350ms across all 4 instruments and interpolates Tri-Atmosphere colors.
 * - Automatically falls back to pure-vector `Pulse` if WebGL is unavailable or context is lost.
 */
export function ZefluxShaderStage({
  mode,
  atmosphere,
  audioRef,
  className = '',
  interactive = true,
}: ZefluxShaderStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const webglCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pulseCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const modeRef = useRef<VisualizerId>(mode);
  const atmosphereRef = useRef<AtmosphereId>(atmosphere);
  const interactiveRef = useRef<boolean>(interactive);

  modeRef.current = mode;
  atmosphereRef.current = atmosphere;
  interactiveRef.current = interactive;

  useEffect(() => {
    const container = containerRef.current;
    const webglCanvas = webglCanvasRef.current;
    const pulseCanvas = pulseCanvasRef.current;
    if (!container || !webglCanvas || !pulseCanvas) return;

    const pulseCtx = pulseCanvas.getContext('2d', { alpha: true });

    // Reduced-motion media query listener
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = reducedMq.matches;
    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    reducedMq.addEventListener('change', onReducedMotionChange);

    // 64x1 RGBA DataTexture carrying live 64-band Bark spectrum into all shaders
    const spectrumBytes = new Uint8Array(64 * 4);
    const spectrumTex = new THREE.DataTexture(
      spectrumBytes,
      64,
      1,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );
    spectrumTex.minFilter = THREE.LinearFilter;
    spectrumTex.magFilter = THREE.LinearFilter;
    spectrumTex.wrapS = THREE.ClampToEdgeWrapping;
    spectrumTex.wrapT = THREE.ClampToEdgeWrapping;
    spectrumTex.needsUpdate = true;

    // Attempt single shared Three.js WebGLRenderer initialization; gracefully fall back to Pulse on failure
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let quadGeo: THREE.PlaneGeometry | null = null;
    let webglAvailable = false;
    let contextLost = false;

    const materials: Partial<Record<WebGLModeId, THREE.ShaderMaterial>> = {};
    const uniformsByMode: Partial<Record<WebGLModeId, ShaderUniformMap>> = {};
    const meshes: Partial<Record<WebGLModeId, THREE.Mesh>> = {};

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: webglCanvas,
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
      renderer.setClearColor(0x000000, 0);
      renderer.autoClear = true;

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      quadGeo = new THREE.PlaneGeometry(2, 2);

      const fragSources: Record<WebGLModeId, string> = {
        orb: ORB_FRAGMENT_SHADER,
        silk: SILK_FRAGMENT_SHADER,
        aurora: AURORA_FRAGMENT_SHADER,
      };

      for (const id of WEBGL_MODES) {
        const uniforms = createUniforms(spectrumTex);
        const mat = new THREE.ShaderMaterial({
          vertexShader: FULLSCREEN_VERTEX_SHADER,
          fragmentShader: fragSources[id],
          uniforms,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(quadGeo, mat);
        mesh.frustumCulled = false;
        mesh.visible = false;
        scene.add(mesh);

        uniformsByMode[id] = uniforms;
        materials[id] = mat;
        meshes[id] = mesh;
      }

      webglAvailable = true;
    } catch {
      webglAvailable = false;
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
    }

    // Handle WebGL context loss & restoration cleanly (never show a black box!)
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      webglCanvas.style.opacity = '0';
      pulseCanvas.style.opacity = '1';
    };
    const onContextRestored = () => {
      contextLost = false;
      spectrumTex.needsUpdate = true;
    };
    webglCanvas.addEventListener('webglcontextlost', onContextLost, false);
    webglCanvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Responsive ResizeObserver with clamped DPR <= 2
    let cssW = Math.max(container.clientWidth, 1);
    let cssH = Math.max(container.clientHeight, 1);
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const handleResize = () => {
      const rect = container.getBoundingClientRect();
      cssW = Math.max(Math.round(rect.width), 1);
      cssH = Math.max(Math.round(rect.height), 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (renderer) {
        renderer.setPixelRatio(dpr);
        renderer.setSize(cssW, cssH, false);
        const drawW = Math.max(Math.round(cssW * dpr), 1);
        const drawH = Math.max(Math.round(cssH * dpr), 1);
        for (const id of WEBGL_MODES) {
          uniformsByMode[id]?.uResolution.value.set(drawW, drawH);
        }
      }

      if (pulseCtx) {
        pulseCanvas.width = Math.max(Math.round(cssW * dpr), 1);
        pulseCanvas.height = Math.max(Math.round(cssH * dpr), 1);
        pulseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    handleResize();

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Non-blocking spring-damped pointer tracking (passive window listeners never block scroll!)
    let targetMouseX = 0;
    let targetMouseY = 0;
    let targetHover = 0;
    let mouseX = 0;
    let mouseY = 0;
    let velX = 0;
    let velY = 0;
    let hover = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!interactiveRef.current) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (inside) {
        targetMouseX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
        targetMouseY = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
        targetHover = 1;
      } else {
        targetHover = 0;
      }
    };
    const onPointerLeave = () => {
      targetHover = 0;
      targetMouseX = 0;
      targetMouseY = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('mouseleave', onPointerLeave);

    // Smooth mode crossfade (350ms) & atmosphere interpolation state
    const initialEffectiveMode: VisualizerId = webglAvailable ? modeRef.current : 'pulse';
    const weights: Record<VisualizerId, number> = {
      orb: initialEffectiveMode === 'orb' ? 1 : 0,
      silk: initialEffectiveMode === 'silk' ? 1 : 0,
      aurora: initialEffectiveMode === 'aurora' ? 1 : 0,
      pulse: initialEffectiveMode === 'pulse' ? 1 : 0,
    };
    let lastWebGLMode: WebGLModeId =
      initialEffectiveMode === 'pulse' ? 'orb' : initialEffectiveMode;

    let darkT = atmosphereRef.current === 'light' ? 0 : 1;
    let glassT = atmosphereRef.current === 'dark-glass' ? 1 : 0;
    let vinylAngle = 0;
    let elapsedSec = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      const dt = Math.min(Math.max((now - lastTs) / 1000, 0.001), 0.05);
      lastTs = now;

      const motionScale = reducedMotion ? 0.22 : 1.0;
      elapsedSec += dt;

      // Spring-damped mouse + velocity
      const prevMX = mouseX;
      const prevMY = mouseY;
      const pointerDamp = 1 - Math.exp(-dt * 7.5);
      const restMX = interactiveRef.current ? targetMouseX : 0;
      const restMY = interactiveRef.current ? targetMouseY : 0;
      const restHover = interactiveRef.current ? targetHover : 0;
      mouseX += (restMX - mouseX) * pointerDamp;
      mouseY += (restMY - mouseY) * pointerDamp;
      hover += (restHover - hover) * (1 - Math.exp(-dt * 5.0));

      const instVx = (mouseX - prevMX) / dt;
      const instVy = (mouseY - prevMY) / dt;
      const velDamp = 1 - Math.exp(-dt * 9.0);
      velX += (Math.max(-2.5, Math.min(2.5, instVx)) - velX) * velDamp;
      velY += (Math.max(-2.5, Math.min(2.5, instVy)) - velY) * velDamp;

      // Smooth Tri-Atmosphere color interpolation
      const atmDamp = 1 - Math.exp(-dt * 6.5);
      const targetDark = atmosphereRef.current === 'light' ? 0 : 1;
      const targetGlass = atmosphereRef.current === 'dark-glass' ? 1 : 0;
      darkT += (targetDark - darkT) * atmDamp;
      glassT += (targetGlass - glassT) * atmDamp;

      // 350ms linear ramp -> cubic smoothstep per mode weight
      const activeMode: VisualizerId =
        webglAvailable && !contextLost ? modeRef.current : 'pulse';
      if (activeMode !== 'pulse') {
        lastWebGLMode = activeMode;
      }
      const step = dt / CROSSFADE_DURATION_SEC;

      for (const id of ['orb', 'silk', 'aurora', 'pulse'] as const) {
        if (id === activeMode) {
          weights[id] = Math.min(1, weights[id] + step);
        } else {
          weights[id] = Math.max(0, weights[id] - step);
        }
      }

      const audio = audioRef.current;
      const bands = audio.bands;
      const subBass =
        ((bands[0] ?? 0) + (bands[1] ?? 0) + (bands[2] ?? 0) + (bands[3] ?? 0)) * 0.25;
      const vocal = audio.mid * 0.72 + audio.treble * 0.28;

      const orbW = cubicEaseInOut(weights.orb);
      const silkW = cubicEaseInOut(weights.silk);
      const auroraW = cubicEaseInOut(weights.aurora);
      const pulseW = cubicEaseInOut(weights.pulse);
      const needsWebGL = webglAvailable && !contextLost && pulseW < 0.999;

      // Render WebGL stage underneath Pulse (0 draw calls when Pulse is 100% active)
      if (renderer && scene && camera && needsWebGL) {
        for (let i = 0; i < 64; i++) {
          const byte = Math.max(0, Math.min(255, Math.round((bands[i] ?? 0) * 255)));
          const off = i * 4;
          spectrumBytes[off] = byte;
          spectrumBytes[off + 1] = byte;
          spectrumBytes[off + 2] = byte;
          spectrumBytes[off + 3] = 255;
        }
        spectrumTex.needsUpdate = true;

        const wMap: Record<WebGLModeId, number> = {
          orb: orbW,
          silk: silkW,
          aurora: auroraW,
        };

        // Zero-dip opaque crossfade: outgoing base shader renders at alpha=1.0 underneath
        // while incoming WebGL shader smoothly blends 0->1 on top!
        for (const id of WEBGL_MODES) {
          const w = wMap[id];
          const mesh = meshes[id];
          const u = uniformsByMode[id];
          if (!mesh || !u) continue;

          const isIncomingWebGL = activeMode === id;
          const isPulseBackdrop = activeMode === 'pulse' && id === lastWebGLMode;
          const isVisible = isPulseBackdrop || w > 0.001;
          mesh.visible = isVisible;
          mesh.renderOrder = isIncomingWebGL ? 2 : 1;

          if (isVisible) {
            const drawAlpha = isIncomingWebGL ? (pulseW > 0.001 ? 1.0 : w) : 1.0;
            const morphVal = isIncomingWebGL ? Math.max(w, pulseW > 0.001 ? 1 - pulseW : w) : 1.0;

            u.uTime.value = elapsedSec;
            u.uMouse.value.set(mouseX, mouseY);
            u.uVelocity.value.set(velX, velY);
            u.uHover.value = hover;
            u.uDarkT.value = darkT;
            u.uGlassT.value = glassT;
            u.uAlpha.value = drawAlpha;
            u.uMorph.value = morphVal;
            u.uSubBass.value = subBass;
            u.uBass.value = audio.bass;
            u.uMid.value = audio.mid;
            u.uVocal.value = vocal;
            u.uTreble.value = audio.treble;
            u.uRms.value = audio.rms;
            u.uBeat.value = audio.beat;
            u.uMotionScale.value = motionScale;
          }
        }

        renderer.render(scene, camera);
        webglCanvas.style.opacity = '1';
      } else {
        webglCanvas.style.opacity = '0';
      }

      // Render pure-vector Pulse Canvas2D smoothly on top when active, crossfading, or fallback
      if (pulseCtx && pulseW > 0.001) {
        vinylAngle += dt * (0.48 + audio.rms * 0.3) * motionScale;
        renderPulseFrame(pulseCtx, cssW, cssH, {
          timeSec: elapsedSec,
          vinylAngle,
          darkT,
          glassT,
          morph: pulseW,
          mouseX,
          mouseY,
          motionScale,
          audio,
        });
        pulseCanvas.style.opacity = pulseW.toFixed(3);
      } else {
        pulseCanvas.style.opacity = '0';
      }

      rafId = requestAnimationFrame(animate);
    };

    // Paint frame 0 immediately so initial hero render has zero 1-frame blank flash
    animate(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      reducedMq.removeEventListener('change', onReducedMotionChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onPointerLeave);
      document.removeEventListener('mouseleave', onPointerLeave);
      webglCanvas.removeEventListener('webglcontextlost', onContextLost);
      webglCanvas.removeEventListener('webglcontextrestored', onContextRestored);

      for (const id of WEBGL_MODES) {
        materials[id]?.dispose();
      }
      quadGeo?.dispose();
      spectrumTex.dispose();
      if (renderer) {
        renderer.dispose();
      }
    };
  }, [audioRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={webglCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ opacity: 0 }}
      />
      <canvas
        ref={pulseCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
