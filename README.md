# Zeflux Web

Official interactive landing page and audio motion lab for **[Zeflux](https://github.com/zane-tv/zeflux)** — a native desktop instrument for YouTube and YouTube Music across macOS, Windows, and Linux.

**Live Site:** [https://zane-tv.github.io/zeflux-web/](https://zane-tv.github.io/zeflux-web/)

## Highlights

- **One Section per Step:** Every section fills the screen, and one push of the wheel, a flick on the trackpad, a swipe or a key turns to the next one, however long the momentum lasts.
- **Six Live Scenes:** The app's own visualizers run on a full-screen stage that tours them by itself until you pick one (`1`–`6`): `Orb` and `Aurora` as Three.js / GLSL shaders with stills where WebGL is missing, `Ridge`, `Pulse` and `Grille` on a 2D canvas, and `Lyrics` with words that fill as they are sung. Scenes draw only while they are on screen, lower their resolution on slow GPUs and hold still with reduced motion.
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
