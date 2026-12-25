import * as THREE from 'three';
import type { LiveAudioFrame, ShaderId } from '../../types/studio';
import { AURORA_FRAGMENT_SHADER } from '../../shaders/aurora.glsl';
import { FULLSCREEN_VERTEX_SHADER } from '../../shaders/common.glsl';
import { ORB_FRAGMENT_SHADER } from '../../shaders/orb.glsl';
import { type Look, bandMean, lerp, smooth } from './instrument';

const SHADERS: Record<ShaderId, string> = { orb: ORB_FRAGMENT_SHADER, aurora: AURORA_FRAGMENT_SHADER };
const ARRIVAL_SEC = 0.9;

/** Pointer over the stage: position from -1 to 1, and `over` from 0 to 1. */
export interface Pointer {
  x: number;
  y: number;
  over: number;
}

/** Both shader scenes on one WebGL context, compiled when first shown. Throws where WebGL is missing. */
export class ShaderRig {
  private renderer: THREE.WebGLRenderer;
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad = new THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>(new THREE.PlaneGeometry(2, 2));
  private materials: Partial<Record<ShaderId, THREE.ShaderMaterial>> = {};
  private levels = new Uint8Array(64 * 4);
  private spectrum = new THREE.DataTexture(this.levels, 64, 1);
  private uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2() },
    uVelocity: { value: new THREE.Vector2() },
    uHover: { value: 0 },
    uDarkT: { value: 1 },
    uGlassT: { value: 0 },
    uAlpha: { value: 1 },
    uMorph: { value: 0 },
    uSubBass: { value: 0 },
    uBass: { value: 0 },
    uMid: { value: 0 },
    uVocal: { value: 0 },
    uTreble: { value: 0 },
    uRms: { value: 0 },
    uBeat: { value: 0 },
    uMotionScale: { value: 1 },
    uLift: { value: 0 },
    uQuality: { value: 1 },
    uSpectrumTex: { value: this.spectrum },
  };
  private shown?: ShaderId;
  private arrival = 0;

  constructor(canvas: HTMLCanvasElement, phone: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, depth: false, powerPreference: 'high-performance' });
    this.spectrum.minFilter = this.spectrum.magFilter = THREE.LinearFilter;
    this.uniforms.uQuality.value = phone ? 0.65 : 1;
    this.quad.frustumCulled = false;
  }

  /** `lift` is how far above the middle the orb sits, as a share of the shorter side. */
  resize(width: number, height: number, scale: number, lift: number) {
    this.uniforms.uLift.value = lift;
    this.renderer.setPixelRatio(scale);
    this.renderer.setSize(width, height, false);
    this.renderer.getDrawingBufferSize(this.uniforms.uResolution.value);
  }

  /** Move `dt` seconds on and draw; `dt` of 0 draws a still. */
  render(id: ShaderId, frame: LiveAudioFrame, look: Look, pointer: Pointer, dt: number) {
    const u = this.uniforms;
    if (id !== this.shown) {
      this.shown = id;
      this.arrival = 0;
      this.quad.material = this.materials[id] ??= new THREE.ShaderMaterial({
        vertexShader: FULLSCREEN_VERTEX_SHADER,
        fragmentShader: SHADERS[id],
        uniforms: u,
        depthTest: false,
        depthWrite: false,
      });
    }
    this.arrival += dt;
    u.uTime.value += dt;
    u.uMorph.value = dt > 0 ? smooth(this.arrival / ARRIVAL_SEC) : 1;
    u.uDarkT.value = look.dark;
    u.uGlassT.value = look.glass;
    u.uSubBass.value = bandMean(frame.bands, 0, 4);
    u.uBass.value = frame.bass;
    u.uMid.value = frame.mid;
    u.uVocal.value = frame.mid * 0.72 + frame.treble * 0.28;
    u.uTreble.value = frame.treble;
    u.uRms.value = frame.rms;
    u.uBeat.value = frame.beat;
    if (dt > 0) {
      const mouse = u.uMouse.value;
      const speed = u.uVelocity.value;
      const [fromX, fromY] = [mouse.x, mouse.y];
      const follow = 1 - Math.exp(-dt * 7.5);
      mouse.set(lerp(fromX, pointer.x, follow), lerp(fromY, pointer.y, follow));
      const calm = 1 - Math.exp(-dt * 9);
      speed.set(
        lerp(speed.x, (mouse.x - fromX) / dt, calm),
        lerp(speed.y, (mouse.y - fromY) / dt, calm),
      ).clampScalar(-2.5, 2.5);
      u.uHover.value = lerp(u.uHover.value, pointer.over, 1 - Math.exp(-dt * 5));
    }
    for (let i = 0; i < 64; i++) this.levels.fill(Math.round(frame.bands[i] * 255), i * 4, i * 4 + 4);
    this.spectrum.needsUpdate = true;
    this.renderer.render(this.quad, this.camera);
  }

  dispose() {
    this.quad.geometry.dispose();
    for (const material of Object.values(this.materials)) material.dispose();
    this.spectrum.dispose();
    this.renderer.dispose();
  }
}
