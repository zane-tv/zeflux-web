import type { AtmosphereId, Locale, VisualizerId } from '../types/studio';

export interface ShowcaseItemCopy {
  id: string;
  label: string;
  badge: string;
  hudTag: string;
}

export interface TranslationSchema {
  meta: {
    title: string;
    skipToContent: string;
  };
  nav: {
    showcase: string;
    studio: string;
    features: string;
    benchmarks: string;
    download: string;
    soundOff: string;
    soundLive: string;
    atmosphereLabel: string;
    menuOpen: string;
    menuClose: string;
  };
  atmospheres: Record<AtmosphereId, { label: string; short: string; symbol: string }>;
  visualizers: Record<VisualizerId, { label: string; tag: string; vram: string }>;
  hero: {
    releasePrefix: string;
    eyebrow: string;
    headlineLine1: string;
    headlineItalic: string;
    headlineLine2: string;
    lead: string;
    ctaDownloadFor: string;
    ctaDownloadGeneric: string;
    ctaExploreStudio: string;
    facts: [string, string, string];
    dockLabel: string;
    dockSoundIdle: string;
    dockSoundLive: string;
    marqueeItems: string[];
  };
  showcase: {
    eyebrow: string;
    heading: string;
    lead: string;
    atmosphereSyncHint: string;
    items: ShowcaseItemCopy[];
  };
  studio: {
    eyebrow: string;
    heading: string;
    lead: string;
    eqTitle: string;
    eqSubtitle: string;
    dragHint: string;
    presets: {
      flat: string;
      warm: string;
      bass: string;
      vocal: string;
      night: string;
    };
    soundOn: string;
    soundOff: string;
    soundHintIdle: string;
    soundHintLive: string;
    lufsLabel: string;
    limiterLabel: string;
    spectrumLabel: string;
    ambientTitle: string;
    ambientSubtitle: string;
    ambientLayers: {
      vinyl: { name: string; detail: string };
      rain: { name: string; detail: string };
      brown: { name: string; detail: string };
    };
    nowPlayingTrack: string;
    nowPlayingArtist: string;
  };
  features: {
    eyebrow: string;
    heading: string;
    lead: string;
    cards: {
      fullscreen: { title: string; body: string; metric: string };
      queue: { title: string; body: string; metric: string };
      inspector: { title: string; body: string; metric: string };
      vault: { title: string; body: string; metric: string };
      pulse: { title: string; body: string; metric: string };
      pipeline: { title: string; body: string; metric: string };
    };
  };
  benchmarks: {
    eyebrow: string;
    heading: string;
    lead: string;
    hardwareTag: string;
    cards: {
      startup: { label: string; detail: string; vsLabel: string };
      memory: { label: string; detail: string; vsLabel: string };
      idleCpu: { label: string; detail: string; vsLabel: string };
      shaders: { label: string; detail: string; vsLabel: string };
    };
    compareTitle: string;
    compareRows: {
      label: string;
      zeflux: string;
      chrome: string;
      zefluxPct: number;
      chromePct: number;
    }[];
    scopeTitle: string;
    scopeSubtitle: string;
    scopeBudget: string;
  };
  download: {
    eyebrow: string;
    heading: string;
    lead: string;
    detectedBadge: string;
    mobileDesktopNotice: string;
    releaseLabel: string;
    allReleases: string;
    sourceCode: string;
    allInOneTag: string;
    gatekeeperNote: string;
    platforms: {
      macos: {
        name: string;
        subtitle: string;
        primaryLabel: string;
        secondaryLabel: string;
        bundleDetail: string;
      };
      windows: {
        name: string;
        subtitle: string;
        primaryLabel: string;
        secondaryLabel: string;
        bundleDetail: string;
      };
      linux: {
        name: string;
        subtitle: string;
        primaryLabel: string;
        secondaryLabel: string;
        bundleDetail: string;
      };
    };
    footer: {
      tagline: string;
      license: string;
      privacy: string;
      github: string;
      releases: string;
      changelog: string;
    };
  };
}

export const TRANSLATIONS: Record<Locale, TranslationSchema> = {
  en: {
    meta: {
      title: 'Zeflux — Cinema & Sound in Pure Motion',
      skipToContent: 'Skip to main content',
    },
    nav: {
      showcase: 'Interface',
      studio: 'Audio Lab',
      features: 'Craft',
      benchmarks: 'Benchmarks',
      download: 'Download',
      soundOff: 'Sound',
      soundLive: 'Live DSP',
      atmosphereLabel: 'Switch atmosphere',
      menuOpen: 'Open menu',
      menuClose: 'Close menu',
    },
    atmospheres: {
      obsidian: { label: 'Obsidian Cinema', short: 'Obsidian', symbol: '☾' },
      'dark-glass': { label: 'Dark Glass', short: 'Dark Glass', symbol: '◈' },
      light: { label: 'Editorial Light', short: 'Light', symbol: '☀' },
    },
    visualizers: {
      orb: { label: 'Orb', tag: 'Liquid Crystal', vram: '130 FPS' },
      silk: { label: 'Silk', tag: 'Harmonic Ribbon', vram: '205 FPS' },
      aurora: { label: 'Aurora', tag: 'Polar 3D Lake', vram: '126 FPS' },
      pulse: { label: 'Pulse', tag: 'Pure Vector', vram: '0 MB VRAM' },
    },
    hero: {
      releasePrefix: 'Latest release',
      eyebrow: 'Native Desktop Instrument for YouTube & Music',
      headlineLine1: 'Cinema & sound,',
      headlineItalic: 'sculpted in motion.',
      headlineLine2: 'Zero browser weight.',
      lead: 'One whisper-quiet native window for YouTube and YouTube Music across macOS, Windows, and Linux. 99% native Rust YouTube engine with zero Python — 347 ms instant playback, 199 MB RAM, 120 Hz GPU shaders, and 64-bit studio audio.',
      ctaDownloadFor: 'Download for',
      ctaDownloadGeneric: 'Download Zeflux',
      ctaExploreStudio: 'Open Audio Lab',
      facts: ['347 ms instant playback', '199–233 MB RAM · 2–5% CPU', 'Zero Python · ~49 MB DMG'],
      dockLabel: 'Live GPU Stage',
      dockSoundIdle: 'Enable live synth',
      dockSoundLive: 'Live synth active',
      marqueeItems: [
        '99% NATIVE RUST YOUTUBE ENGINE',
        '347 ms ZERO-PYTHON PLAYBACK',
        '199–233 MB ACTIVE RAM',
        '0.0–0.4% IDLE · 2–5% PLAYBACK CPU',
        'ZERO PYTHON · ~49 MB DMG',
        '10-BAND f64 PARAMETRIC EQ',
        'METAL · VULKAN · DX12',
        '0 MB VRAM PULSE MODE',
      ],
    },
    showcase: {
      eyebrow: 'Real Application Frames',
      heading: 'Three atmospheres. One frameless cinema stage.',
      lead: 'Every frame below is captured directly from the native 1440×870 Zeflux release binary — from smoked macOS vibrancy to warm eggshell paper, live 1080p HUD controls, and 6-tab inspection.',
      atmosphereSyncHint: 'Click Dark Glass, Obsidian, or Light to morph the entire page alongside the stage.',
      items: [
        { id: 'watch-dark-glass', label: 'Dark Glass', badge: '◈ Vibrancy', hudTag: '4-Layer Cinematic Lighting' },
        { id: 'watch-obsidian', label: 'Obsidian', badge: '☾ Cinema', hudTag: '#0b0a09 Frameless Posters' },
        { id: 'watch-light', label: 'Editorial Light', badge: '☀ Eggshell', hudTag: 'Adaptive 1–5 Col Gallery' },
        { id: 'inspector-info', label: 'Cinema + Info', badge: '1080p HUD', hudTag: 'Timestamps · Comments · Telemetry' },
        { id: 'stage-studio', label: 'Audio Studio', badge: 'f64 EQ', hudTag: 'Resonant Orb + 10-Band Spline' },
        { id: 'stage-pulse', label: 'Pulse Vector', badge: '0 MB VRAM', hudTag: '64-Band Bark Radial Crown' },
        { id: 'listen-home', label: 'Listen Home', badge: 'YT Music', hudTag: 'Audio Spheres Quick Picks' },
        { id: 'settings-modal', label: 'Settings ⌘,', badge: 'Smoked Modal', hudTag: '120Hz · Downloads · Keychain' },
      ],
    },
    studio: {
      eyebrow: 'Interactive DSP Motion Lab',
      heading: 'Sculpt the spectrum in real time.',
      lead: 'Drag any of the ten parametric nodes below or snap between studio curves. Turn on the procedural Web Audio synth to hear real BiquadFilter shaping, soft peak limiting, and layered ambient textures live.',
      eqTitle: '10-Band Parametric EQ',
      eqSubtitle: '31 Hz – 16 kHz · Catmull-Rom Spline',
      dragHint: 'Drag nodes vertically (−12 dB to +12 dB)',
      presets: {
        flat: 'Flat',
        warm: 'Studio Warm',
        bass: 'Deep Bass',
        vocal: 'Vocal Air',
        night: 'Late Night',
      },
      soundOn: 'Stop Audio Synth',
      soundOff: 'Start Live Synth',
      soundHintIdle: 'Harmonic preview animation active · Audio muted by default',
      soundHintLive: 'Real Web Audio 10-band Biquad EQ + live 1024-pt FFT active',
      lufsLabel: 'Loudness',
      limiterLabel: 'Peak Ceiling',
      spectrumLabel: '64-Band Bark Spectrum',
      ambientTitle: 'Ambient Soundscape Mixer',
      ambientSubtitle: 'Procedural stereo noise generators',
      ambientLayers: {
        vinyl: { name: 'Vinyl Crackle', detail: 'Warm surface micro-dust' },
        rain: { name: 'Warm Rain', detail: 'Filtered stereo pink veil' },
        brown: { name: 'Brown Noise', detail: 'Deep acoustic room floor' },
      },
      nowPlayingTrack: 'Nocturne in D Minor (Procedural)',
      nowPlayingArtist: 'Zeflux 48 kHz / f64 Engine',
    },
    features: {
      eyebrow: 'Engineered Instruments',
      heading: 'Quiet precision in every micro-interaction.',
      lead: 'No bloated webviews or idle browser tabs. Every panel, transport control, and signal lane is purpose-built for focused listening and cinema playback.',
      cards: {
        fullscreen: {
          title: 'True Video Fullscreen & Glass HUD',
          body: 'Edge-to-edge Video-Only Fullscreen with hardware VideoToolbox & FFmpeg decode, auto-fading transport pills, click-outside dismissal, and precision scrub preview.',
          metric: '0.5×–2.0× · 4K HDR',
        },
        queue: {
          title: 'Smart 2-Section Queue & Autoplay',
          body: 'Pinned manual picks play first while endless Auto-Mix recommendations flow seamlessly beneath — drag, promote, or hand off with zero interruption.',
          metric: 'Up Next + Auto-Mix',
        },
        inspector: {
          title: 'Inspector Info & Live Comments',
          body: 'Save 16:9 HD thumbnails, jump straight to clickable description timestamps, read Geist Mono stream telemetry, and browse Top or Newest YouTube comments inline.',
          metric: '6-Tab Expandable',
        },
        vault: {
          title: 'Keychain Vault & Zero-Trace Incognito',
          body: 'Multi-account cookies live exclusively inside native OS Keychain encryption. Toggle Incognito to strip every auth header and pause local SQLite history immediately.',
          metric: 'Zero Telemetry',
        },
        pulse: {
          title: 'Zero-Shader Pulse Vector Stage',
          body: 'Switch to pure native vector geometry whenever you want maximum battery life: spinning vinyl core, orbital dial rings, and 64 Bark ticks at 0 MB GPU shader VRAM.',
          metric: '0 MB wgpu VRAM',
        },
        pipeline: {
          title: 'Lock-Free Native Signal Pipeline',
          body: 'YouTube streams pass straight through lock-free f64 DSP, 2048-pt Hann FFT, and Metal, Vulkan, or DX12 frames locked cleanly inside the 8.3 ms 120 Hz budget.',
          metric: '80.8 µs DSP + FFT',
        },
      },
    },
    benchmarks: {
      eyebrow: 'Measured Hardware Telemetry',
      heading: 'Measured on Apple M1. Built for 120 Hz.',
      lead: 'Real release-binary measurements on Apple M1 (macOS arm64, 1600×900 Retina). Every shader clears the 8.33 ms ProMotion budget while resting at 0.0–0.4% idle CPU and 2–5% live playback CPU.',
      hardwareTag: 'Apple M1 · 16 GB · --release LTO',
      cards: {
        startup: {
          label: 'Instant Playback',
          detail: 'Zero-Python VISIONOS → stream',
          vsLabel: '37× faster than yt-dlp launch',
        },
        memory: {
          label: 'Active Footprint',
          detail: '199 MB Cinema · 233 MB Audio',
          vsLabel: 'vs ~1,100 MB Chrome / Electron',
        },
        idleCpu: {
          label: 'Idle / Live CPU',
          detail: '2–5% playback · 0.0% unfocused',
          vsLabel: '8.3×–23.6× leaner than browsers',
        },
        shaders: {
          label: 'Retina Metal FPS',
          detail: 'Orb 130 · Silk 205 · Lyrics 344',
          vsLabel: 'All 4 clear 120 Hz ProMotion',
        },
      },
      compareTitle: 'Native Footprint vs. Browser & Electron',
      compareRows: [
        { label: 'Active Memory (MB)', zeflux: '199 MB', chrome: '1,100 MB', zefluxPct: 18, chromePct: 100 },
        { label: 'Instant Playback (ms)', zeflux: '347 ms', chrome: '2,400 ms', zefluxPct: 14, chromePct: 100 },
        { label: 'macOS DMG Installer (MB)', zeflux: '49 MB', chrome: '340 MB', zefluxPct: 14, chromePct: 100 },
        { label: 'Playback CPU Load (%)', zeflux: '2–5%', chrome: '35%', zefluxPct: 11, chromePct: 100 },
      ],
      scopeTitle: 'Live 120 Hz Frametime Trace',
      scopeSubtitle: 'Metal Orb · 7.68 ms avg · 0 dropped frames',
      scopeBudget: '8.33 ms 120 Hz budget',
    },
    download: {
      eyebrow: 'Cross-Platform Native Releases',
      heading: 'Install Zeflux in seconds.',
      lead: '99% native Rust YouTube engine with ffmpeg bundled — zero Python, ~49 MB DMG (-42% lighter). Install once and play in ~347 ms with verified SHA-256 checksums.',
      detectedBadge: 'This device',
      mobileDesktopNotice: 'Desktop app for macOS, Windows & Linux',
      releaseLabel: 'Release',
      allReleases: 'All Releases & SHA256SUMS',
      sourceCode: 'View Source on GitHub',
      allInOneTag: 'Zero Python · Native Rust',
      gatekeeperNote:
        'macOS note: on first launch of an ad-hoc signed build, right-click Zeflux.app → Open or clear quarantine with xattr -dr com.apple.quarantine /Applications/Zeflux.app.',
      platforms: {
        macos: {
          name: 'macOS',
          subtitle: 'macOS 13.0+ · Apple Silicon & Intel',
          primaryLabel: 'Apple Silicon (.dmg)',
          secondaryLabel: 'Intel x86_64 (.dmg)',
          bundleDetail: 'ffmpeg bundled · zero Python · ~49 MB',
        },
        windows: {
          name: 'Windows',
          subtitle: 'Windows 10 / 11 · x64 DirectX 12',
          primaryLabel: 'Installer (.exe)',
          secondaryLabel: 'Portable (.zip)',
          bundleDetail: 'Inno Setup · ffmpeg bundled · 0 Python',
        },
        linux: {
          name: 'Linux',
          subtitle: 'Ubuntu / Debian / Arch · x64 Vulkan',
          primaryLabel: 'Debian Package (.deb)',
          secondaryLabel: 'Archive (.tar.gz)',
          bundleDetail: '.deb & .tar.gz · ffmpeg bundled',
        },
      },
      footer: {
        tagline: 'Cinema & Sound in Pure Motion — MIT Open Source.',
        license: 'MIT License © 2026 zane-tv',
        privacy: 'Local SQLite WAL · OS Keychain · Zero telemetry',
        github: 'GitHub',
        releases: 'Releases',
        changelog: 'Changelog',
      },
    },
  },
  vi: {
    meta: {
      title: 'Zeflux — Điện Ảnh & Âm Thanh Trong Chuyển Động Thuần Khiết',
      skipToContent: 'Chuyển tới nội dung chính',
    },
    nav: {
      showcase: 'Giao diện',
      studio: 'Phòng âm thanh',
      features: 'Tinh hoa',
      benchmarks: 'Hiệu năng',
      download: 'Tải về',
      soundOff: 'Âm thanh',
      soundLive: 'DSP Sống',
      atmosphereLabel: 'Đổi không gian ánh sáng',
      menuOpen: 'Mở trình đơn',
      menuClose: 'Đóng trình đơn',
    },
    atmospheres: {
      obsidian: { label: 'Obsidian Cinema', short: 'Obsidian', symbol: '☾' },
      'dark-glass': { label: 'Dark Glass', short: 'Dark Glass', symbol: '◈' },
      light: { label: 'Editorial Light', short: 'Sáng', symbol: '☀' },
    },
    visualizers: {
      orb: { label: 'Orb', tag: 'Pha Lê Lỏng', vram: '130 FPS' },
      silk: { label: 'Silk', tag: 'Dải Lụa Sóng', vram: '205 FPS' },
      aurora: { label: 'Aurora', tag: 'Cực Quang 3D', vram: '126 FPS' },
      pulse: { label: 'Pulse', tag: 'Vector Thuần', vram: '0 MB VRAM' },
    },
    hero: {
      releasePrefix: 'Phiên bản mới nhất',
      eyebrow: 'Nhạc Cụ Desktop Thuần Native Cho YouTube & Music',
      headlineLine1: 'Điện ảnh & âm thanh,',
      headlineItalic: 'tạc trong chuyển động.',
      headlineLine2: 'Nhẹ không tì vết.',
      lead: 'Một cửa sổ native tĩnh lặng cho YouTube và YouTube Music trên macOS, Windows và Linux. Engine YouTube 99% Rust gốc, không Python — phát tức thì 347 ms, 199 MB RAM, shader 120 Hz và âm thanh 64-bit.',
      ctaDownloadFor: 'Tải về cho',
      ctaDownloadGeneric: 'Tải Zeflux',
      ctaExploreStudio: 'Mở Phòng Âm Thanh',
      facts: ['Phát tức thì 347 ms', '199–233 MB RAM · 2–5% CPU', 'Không Python · ~49 MB DMG'],
      dockLabel: 'Sân Khấu GPU Sống',
      dockSoundIdle: 'Bật âm thanh thử',
      dockSoundLive: 'Đang phát synth sống',
      marqueeItems: [
        'ENGINE YOUTUBE 99% RUST GỐC',
        'PHÁT TỨC THÌ 347 ms KHÔNG PYTHON',
        '199–233 MB RAM HOẠT ĐỘNG',
        'CPU NGHỈ 0.0–0.4% · PHÁT 2–5%',
        'KHÔNG PYTHON · ~49 MB DMG',
        'EQ THAM SỐ 10 DẢI f64',
        'METAL · VULKAN · DX12',
        'CHẾ ĐỘ PULSE 0 MB VRAM',
      ],
    },
    showcase: {
      eyebrow: 'Ảnh Chụp Thực Từ Bản Phát Hành',
      heading: 'Ba sắc thái ánh sáng. Một sân khấu không viền.',
      lead: 'Mọi khung hình bên dưới đều chụp trực tiếp ở độ phân giải 1440×870 từ bản dựng native của Zeflux — từ kính khói macOS đến giấy sáng thanh lịch, HUD 1080p và thanh Inspector 6 thẻ.',
      atmosphereSyncHint: 'Nhấn Dark Glass, Obsidian hoặc Sáng để đồng bộ không gian ánh sáng cho toàn bộ trang.',
      items: [
        { id: 'watch-dark-glass', label: 'Dark Glass', badge: '◈ Kính Khói', hudTag: 'Ánh Sáng Điện Ảnh 4 Lớp' },
        { id: 'watch-obsidian', label: 'Obsidian', badge: '☾ Rạp Đêm', hudTag: 'Khung 16:9 Không Viền #0b0a09' },
        { id: 'watch-light', label: 'Sáng Biên Tập', badge: '☀ Giấy Ấm', hudTag: 'Lưới 1–5 Cột Thích Ứng' },
        { id: 'inspector-info', label: 'Phim + Info', badge: 'HUD 1080p', hudTag: 'Mốc Thời Gian · Bình Luận · Luồng' },
        { id: 'stage-studio', label: 'Phòng Thu', badge: 'EQ f64', hudTag: 'Quả Cầu Orb + Đường Cong 10 Dải' },
        { id: 'stage-pulse', label: 'Pulse Vector', badge: '0 MB VRAM', hudTag: 'Vương Miện Phổ Bark 64 Dải' },
        { id: 'listen-home', label: 'Không Gian Nghe', badge: 'YT Music', hudTag: 'Chọn Nhanh Đĩa Âm Thanh' },
        { id: 'settings-modal', label: 'Cài Đặt ⌘,', badge: 'Kính Nổi', hudTag: '120Hz · Tải Offline · Keychain' },
      ],
    },
    studio: {
      eyebrow: 'Phòng Thí Nghiệm DSP Tương Tác',
      heading: 'Điêu khắc phổ âm ngay theo thời gian thực.',
      lead: 'Kéo trực tiếp từng điểm trong 10 dải tần EQ bên dưới hoặc chuyển nhanh giữa các preset phòng thu. Bật bộ tổng hợp Web Audio để nghe bộ lọc BiquadFilter thực, bộ giới hạn đỉnh mềm và không gian tạp âm hữu cơ.',
      eqTitle: 'EQ Tham Số 10 Dải',
      eqSubtitle: '31 Hz – 16 kHz · Đường Cong Catmull-Rom',
      dragHint: 'Kéo các nút theo chiều dọc (−12 dB tới +12 dB)',
      presets: {
        flat: 'Phẳng',
        warm: 'Ấm Phòng Thu',
        bass: 'Trầm Sâu',
        vocal: 'Giọng Sáng',
        night: 'Đêm Khuya',
      },
      soundOn: 'Tắt Âm Thanh',
      soundOff: 'Bật Synth Sống',
      soundHintIdle: 'Đang chạy sóng hài trực quan · Âm thanh mặc định tắt',
      soundHintLive: 'Đang chạy EQ 10 dải BiquadFilter + phổ FFT 1024 điểm thực',
      lufsLabel: 'Độ To Chuẩn',
      limiterLabel: 'Trần Giới Hạn',
      spectrumLabel: 'Phổ Tần Bark 64 Dải',
      ambientTitle: 'Bộ Trộn Không Gian Âm Thanh',
      ambientSubtitle: 'Tạo chất âm stereo thời gian thực',
      ambientLayers: {
        vinyl: { name: 'Tiếng Đĩa Than', detail: 'Hạt bụi ấm bề mặt vinyl' },
        rain: { name: 'Mưa Ấm', detail: 'Màn mưa hồng stereo dịu êm' },
        brown: { name: 'Nhiễu Nâu', detail: 'Nền âm trầm sâu tĩnh lặng' },
      },
      nowPlayingTrack: 'Dạ Khúc Rê Thứ (Tổng Hợp Trực Tiếp)',
      nowPlayingArtist: 'Động Cơ Zeflux 48 kHz / f64',
    },
    features: {
      eyebrow: 'Kiến Trúc Tinh Xảo',
      heading: 'Sự chuẩn xác tĩnh lặng trong từng chuyển động nhỏ.',
      lead: 'Không webview cồng kềnh, không tiến trình trình duyệt chạy ngầm. Mọi thanh điều khiển, hàng đợi và luồng tín hiệu đều được rèn riêng cho trải nghiệm nghe nhìn tập trung.',
      cards: {
        fullscreen: {
          title: 'Toàn Màn Hình Video Thực & HUD Kính',
          body: 'Phát video tràn viền với giải mã phần cứng VideoToolbox & FFmpeg, cụm nút kính tự ẩn hiện mượt mà, nhấn ra ngoài để đóng và tua chính xác.',
          metric: '0.5×–2.0× · 4K HDR',
        },
        queue: {
          title: 'Hàng Đợi 2 Phần Thông Minh & Tự Phát',
          body: 'Bài bạn chọn tay luôn được ưu tiên phát trước, trong khi danh sách Auto-Mix nối tiếp liền mạch phía dưới — kéo thả và chuyển bài không gián đoạn.',
          metric: 'Tiếp Theo + Auto-Mix',
        },
        inspector: {
          title: 'Thẻ Thông Tin & Bình Luận Trực Tiếp',
          body: 'Lưu ảnh bìa 16:9 HD, nhảy thẳng tới mốc thời gian trong mô tả, xem thông số luồng Geist Mono và đọc bình luận Hàng đầu / Mới nhất ngay trong ứng dụng.',
          metric: '6 Thẻ Mở Rộng',
        },
        vault: {
          title: 'Két Keychain & Ẩn Danh Không Dấu Vết',
          body: 'Cookie đa tài khoản được mã hóa hoàn toàn trong Keychain hệ điều hành. Bật Ẩn danh để gỡ bỏ mọi khóa xác thực và tạm ngưng ghi lịch sử SQLite tức thì.',
          metric: 'Không Telemetry',
        },
        pulse: {
          title: 'Sân Khấu Vector Thuần Pulse',
          body: 'Chuyển sang đồ họa vector thuần bất cứ khi nào cần tối đa thời lượng pin: đĩa vinyl xoay quán tính, vòng chia quỹ đạo và 64 vạch Bark với 0 MB VRAM.',
          metric: '0 MB wgpu VRAM',
        },
        pipeline: {
          title: 'Đường Ống Tín Hiệu Native Không Khóa',
          body: 'Luồng YouTube đi thẳng qua DSP f64 không cấp phát bộ nhớ, FFT Hann 2048 điểm và khung hình Metal, Vulkan hoặc DX12 vững vàng trong ngân sách 8.3 ms 120 Hz.',
          metric: '80.8 µs DSP + FFT',
        },
      },
    },
    benchmarks: {
      eyebrow: 'Đo Đạc Thực Tế Trên Phần Cứng',
      heading: 'Đo trực tiếp trên Apple M1. Sẵn sàng cho 120 Hz.',
      lead: 'Số liệu đo trực tiếp trên Apple M1 (macOS arm64, Retina 1600×900). Cả 4 bộ shader đều vượt xa chuẩn 8.33 ms ProMotion trong khi CPU nghỉ chỉ 0.0–0.4% và phát nhạc/video chỉ 2–5%.',
      hardwareTag: 'Apple M1 · 16 GB · --release LTO',
      cards: {
        startup: {
          label: 'Phát Tức Thì',
          detail: 'VISIONOS không Python → phát ngay',
          vsLabel: 'Nhanh gấp 37× so với gọi yt-dlp',
        },
        memory: {
          label: 'Bộ Nhớ Thực',
          detail: '199 MB phim 1080p · 233 MB nhạc',
          vsLabel: 'so với ~1,100 MB Chrome / Electron',
        },
        idleCpu: {
          label: 'CPU Nghỉ / Phát',
          detail: '2–5% khi phát · 0.0% khi ẩn nền',
          vsLabel: 'Nhẹ hơn trình duyệt 8.3×–23.6×',
        },
        shaders: {
          label: 'Metal Retina FPS',
          detail: 'Orb 130 · Silk 205 · Lyrics 344',
          vsLabel: 'Cả 4 vượt ngưỡng 120 Hz ProMotion',
        },
      },
      compareTitle: 'Dấu Chân Native So Với Trình Duyệt & Electron',
      compareRows: [
        { label: 'Bộ nhớ hoạt động (MB)', zeflux: '199 MB', chrome: '1,100 MB', zefluxPct: 18, chromePct: 100 },
        { label: 'Thời gian phát nhạc (ms)', zeflux: '347 ms', chrome: '2,400 ms', zefluxPct: 14, chromePct: 100 },
        { label: 'Bộ cài macOS DMG (MB)', zeflux: '49 MB', chrome: '340 MB', zefluxPct: 14, chromePct: 100 },
        { label: 'CPU khi phát (%)', zeflux: '2–5%', chrome: '35%', zefluxPct: 11, chromePct: 100 },
      ],
      scopeTitle: 'Biểu Đồ Thời Gian Khung 120 Hz',
      scopeSubtitle: 'Metal Orb · Trung bình 7.68 ms · 0 rớt khung',
      scopeBudget: 'Ngân sách 8.33 ms (120 Hz)',
    },
    download: {
      eyebrow: 'Bản Phát Hành Native Đa Nền Tảng',
      heading: 'Cài đặt Zeflux trong vài giây.',
      lead: 'Engine YouTube 99% Rust gốc tích hợp sẵn ffmpeg — không Python, bản cài DMG ~49 MB (nhẹ hơn 42%). Mở là phát trong ~347 ms kèm mã kiểm chứng SHA-256.',
      detectedBadge: 'Thiết bị này',
      mobileDesktopNotice: 'Ứng dụng máy tính cho macOS, Windows & Linux',
      releaseLabel: 'Phiên bản',
      allReleases: 'Tất cả bản phát hành & SHA256SUMS',
      sourceCode: 'Xem mã nguồn trên GitHub',
      allInOneTag: 'Không Python · Rust Gốc',
      gatekeeperNote:
        'Lưu ý macOS: lần mở đầu tiên với bản ký ad-hoc, nhấn chuột phải Zeflux.app → Mở, hoặc chạy xattr -dr com.apple.quarantine /Applications/Zeflux.app.',
      platforms: {
        macos: {
          name: 'macOS',
          subtitle: 'macOS 13.0+ · Apple Silicon & Intel',
          primaryLabel: 'Apple Silicon (.dmg)',
          secondaryLabel: 'Intel x86_64 (.dmg)',
          bundleDetail: 'Sẵn ffmpeg · không Python · ~49 MB',
        },
        windows: {
          name: 'Windows',
          subtitle: 'Windows 10 / 11 · x64 DirectX 12',
          primaryLabel: 'Trình cài đặt (.exe)',
          secondaryLabel: 'Bản di động (.zip)',
          bundleDetail: 'Inno Setup · sẵn ffmpeg · không Python',
        },
        linux: {
          name: 'Linux',
          subtitle: 'Ubuntu / Debian / Arch · x64 Vulkan',
          primaryLabel: 'Gói Debian (.deb)',
          secondaryLabel: 'Gói nén (.tar.gz)',
          bundleDetail: '.deb & .tar.gz · tích hợp sẵn ffmpeg',
        },
      },
      footer: {
        tagline: 'Điện Ảnh & Âm Thanh Trong Chuyển Động Thuần Khiết — Mã nguồn mở MIT.',
        license: 'Giấy phép MIT © 2026 zane-tv',
        privacy: 'SQLite WAL cục bộ · Keychain OS · Không telemetry',
        github: 'GitHub',
        releases: 'Phát hành',
        changelog: 'Nhật ký thay đổi',
      },
    },
  },
};
