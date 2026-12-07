# Zeflux Web

Official interactive 3D landing page and audio motion lab for **[Zeflux](https://github.com/zane-tv/zeflux)** — a native desktop instrument for YouTube and YouTube Music across macOS, Windows, and Linux.

**Live Site:** [https://zane-tv.github.io/zeflux-web/](https://zane-tv.github.io/zeflux-web/)

## Highlights

- **Interactive Three.js / GLSL Shader Stage:** Live `Orb`, `Silk`, `Aurora`, and zero-shader pure-vector `Pulse` instruments with cursor refraction and automatic WebGL fallback.
- **Tri-Atmosphere Live Morphing:** Instant switching between **Obsidian Cinema (`☾`)**, **Dark Glass (`◈`)**, and **Editorial Light (`☀`)** across every surface and shader (`L` shortcut).
- **Interactive 10-Band Parametric EQ & Web Audio Synth:** Draggable Catmull-Rom EQ spline (`31 Hz–16 kHz`) wired to live `BiquadFilterNode` shaping, 64-band Bark FFT spectrum, LUFS / limiter meters, and procedural ambient soundscape layers.
- **Bilingual (`EN` / `VI`):** Instant English & Vietnamese localization.
- **Live GitHub Releases Integration:** Auto-detects visitor OS (macOS, Windows, Linux) and links directly to the latest verified release artifacts.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## License

MIT © 2026 [zane-tv](https://github.com/zane-tv)
