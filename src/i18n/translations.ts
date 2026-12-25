import type { Locale } from '../types/studio';

const en = {
  meta: {
    title: 'Zeflux — Sound in motion',
    skipToContent: 'Skip to main content',
  },
  nav: {
    stage: 'Scenes', showcase: 'Overview', studio: 'Audio Lab', features: 'Features', benchmarks: 'Performance',
    download: 'Download', atmosphereLabel: 'Change theme', menuOpen: 'Open menu', menuClose: 'Close menu',
  },
  atmospheres: { obsidian: 'Obsidian', 'dark-glass': 'Dark Glass', light: 'Light' },
  audioError: 'Audio couldn’t start. Allow sound in your browser and try again.',
  play: 'Listen now', stop: 'Stop audio', close: 'Close', expand: 'Enlarge image',
  motion: { pause: 'Pause motion', resume: 'Resume motion' },
  upcoming: 'Arrives in the next release.',
  hero: {
    title: 'Sound in', emphasis: 'motion',
    lead: 'YouTube and YouTube Music, together in one native desktop app.',
    explore: 'Explore Zeflux',
  },
  stage: {
    title: 'One song,', emphasis: 'six scenes', choose: 'Scene',
    names: { orb: 'Orb', ridge: 'Ridge', aurora: 'Aurora', pulse: 'Pulse', lyrics: 'Lyrics', grille: 'Grille' },
    notes: {
      orb: 'A drop of liquid light that swells with every bass note.',
      ridge: 'Each line is one moment of the spectrum. The last seconds of sound recede to the horizon.',
      aurora: 'Curtains of northern light, moved by the voice.',
      pulse: 'A record inside a precision dial. Every beat leaves it as a wave.',
      lyrics: 'Words fill in as they are sung. Click a line to jump there.',
      grille: 'A loudspeaker panel. Sound starts in the middle and travels to the rim.',
    },
    song: 'Nocturne',
    lines: [
      'Harbour lights are humming low', 'Every window holds a tune', 'Turn the volume up so slow',
      'Let the night come through', 'Carry me, carry me', 'Over the water, over the blue',
      'Stay until the last song fades', 'I’ll be listening for you', 'Harbour lights are humming low',
    ],
  },
  showcase: {
    title: 'Your listening', emphasis: 'room',
    views: { watch: 'Watch', listen: 'Listen', lyrics: 'Lyrics', studio: 'Studio', inspector: 'Inspector', settings: 'Settings' },
  },
  studio: {
    title: 'Shape the', emphasis: 'sound',
    lead: 'Play the nocturne. Drag a point to change the mix, or try a preset.',
    eqTitle: '10-band equalizer', reset: 'Reset',
    presets: { flat: 'Flat', warm: 'Warm', bass: 'Deep bass', vocal: 'Vocals', night: 'Late night' },
    ambientLayers: { vinyl: 'Vinyl crackle', rain: 'Rain', brown: 'Brown noise' },
    spectrum: '64-band spectrum', loudness: 'Loudness', peak: 'Peak',
  },
  features: {
    title: 'Inside', emphasis: 'Zeflux',
    fullscreen: { title: 'Full-screen playback', body: 'The controls fade out to leave just the film. Move the pointer to preview a frame or change playback speed from 0.5× to 2×.' },
    island: { title: 'Dynamic Island', body: 'The track, queue and volume drop down from the MacBook notch, over whatever you are doing. Screens without a notch get a floating pill.' },
    queue: { title: 'Your queue first', body: 'Drag your picks into order. Auto-Mix waits until the last track you chose finishes.' },
    inspector: { title: 'Chapters and comments', body: 'Jump to a timestamp, save a thumbnail or read the latest YouTube comments without leaving the player.' },
    vault: { title: 'Private listening', body: 'Account cookies stay in your system keychain. Incognito mode drops account credentials from requests and pauses local history.' },
    pipeline: { title: 'Studio processing', body: 'Zeflux processes audio at 64-bit precision and maps it to each frame using a 2,048-point FFT. Visuals run on Metal, Vulkan or DirectX 12.' },
  },
  benchmarks: {
    title: 'Playback,', emphasis: 'measured',
    hardware: 'Apple M1 · 16 GB · macOS', compare: 'Compare with', metric: 'Measurement', report: 'Full report',
    release: {
      name: 'vs. Zeflux 0.7.3', ours: 'New version', other: 'Zeflux 0.7.3',
      labels: [
        'CPU power, music on the Watch page', 'The same with picture-in-picture open', 'Scrolling 300 videos',
        'Memory with 300 videos open', 'CPU power, 1080p video',
      ],
      note: 'Power is the energy macOS charges to the app each second.',
    },
    browser: {
      name: 'vs. Chrome / Electron', ours: 'Zeflux', other: 'Chrome / Electron',
      labels: ['Memory during video playback', 'Time to playback', 'macOS installer', 'CPU during playback'],
      note: 'Audio playback uses 233 MB of memory. At idle, CPU usage falls to 0–0.4%.',
    },
  },
  download: {
    title: 'Take it', emphasis: 'home',
    lead: 'A native player for YouTube and YouTube Music. Includes FFmpeg, no Python required.',
    desktop: 'Choose a desktop version for your computer.',
    platforms: {
      macos: { name: 'macOS', subtitle: 'macOS 13+', primary: 'Apple Silicon (.dmg)', secondary: 'Intel (.dmg)' },
      windows: { name: 'Windows', subtitle: 'Windows 10 / 11 · x64', primary: 'Installer (.exe)', secondary: 'Portable (.zip)' },
      linux: { name: 'Linux', subtitle: 'Linux · x64', primary: 'Debian package (.deb)', secondary: 'Archive (.tar.gz)' },
    },
    gatekeeperNote: 'On first launch, you may need to right-click Zeflux.app and choose Open.',
    releases: 'Releases & checksums', changelog: 'Changelog', back: 'Back to top',
  },
};

export type TranslationSchema = typeof en;

const vi: TranslationSchema = {
  meta: { title: 'Zeflux — Thanh âm chuyển động', skipToContent: 'Đến nội dung chính' },
  nav: {
    stage: 'Khung cảnh', showcase: 'Giao diện', studio: 'Phòng thu', features: 'Tính năng', benchmarks: 'Hiệu năng',
    download: 'Tải về', atmosphereLabel: 'Đổi giao diện', menuOpen: 'Mở trình đơn', menuClose: 'Đóng trình đơn',
  },
  atmospheres: { obsidian: 'Obsidian', 'dark-glass': 'Kính tối', light: 'Sáng' },
  audioError: 'Không thể phát âm thanh. Hãy cho phép trình duyệt phát tiếng rồi thử lại.',
  play: 'Nghe thử', stop: 'Dừng phát', close: 'Đóng', expand: 'Phóng to ảnh',
  motion: { pause: 'Dừng chuyển động', resume: 'Bật chuyển động' },
  upcoming: 'Có trong bản phát hành tới.',
  hero: {
    title: 'Thanh âm', emphasis: 'chuyển động',
    lead: 'Xem YouTube và nghe YouTube Music trong cùng một ứng dụng trên máy tính.',
    explore: 'Khám phá Zeflux',
  },
  stage: {
    title: 'Một bản nhạc,', emphasis: 'sáu khung cảnh', choose: 'Khung cảnh',
    names: en.stage.names,
    notes: {
      orb: 'Giọt sáng lỏng phồng lên theo từng nốt trầm.',
      ridge: 'Mỗi đường là một khoảnh khắc của phổ âm. Vài giây vừa qua lùi dần về phía chân trời.',
      aurora: 'Dải cực quang lay động theo giọng hát.',
      pulse: 'Đĩa nhạc nằm giữa mặt đồng hồ. Mỗi nhịp tỏa ra thành một vòng sóng.',
      lyrics: 'Chữ sáng dần theo lời hát. Bấm vào một câu để nghe từ đó.',
      grille: 'Tấm lưới loa. Âm thanh bắt đầu từ tâm rồi lan ra tận rìa.',
    },
    song: 'Dạ khúc',
    lines: [
      'Đèn bến cảng ngân khe khẽ', 'Mỗi ô cửa giữ một lời ca', 'Ta vặn to dần thật nhẹ',
      'Cho đêm ùa qua hiên nhà', 'Đưa ta đi, đưa ta đi', 'Qua mặt nước, qua màu xanh',
      'Ở lại đến khi bài cuối tắt', 'Còn ta vẫn lắng nghe', 'Đèn bến cảng ngân khe khẽ',
    ],
  },
  showcase: {
    title: 'Góc nghe', emphasis: 'của bạn',
    views: { watch: 'Xem', listen: 'Nghe', lyrics: 'Lời bài hát', studio: 'Phòng thu', inspector: 'Thông tin', settings: 'Cài đặt' },
  },
  studio: {
    title: 'Chỉnh', emphasis: 'chất âm',
    lead: 'Bật bản dạ khúc. Kéo từng điểm để chỉnh âm, hoặc chọn một cấu hình có sẵn.',
    eqTitle: 'Bộ chỉnh âm 10 dải tần', reset: 'Đặt lại',
    presets: { flat: 'Phẳng', warm: 'Ấm', bass: 'Trầm sâu', vocal: 'Giọng hát', night: 'Đêm khuya' },
    ambientLayers: { vinyl: 'Tiếng đĩa than', rain: 'Tiếng mưa', brown: 'Nhiễu nâu' },
    spectrum: 'Phổ âm 64 dải', loudness: 'Độ lớn', peak: 'Mức đỉnh',
  },
  features: {
    title: 'Bên trong', emphasis: 'Zeflux',
    fullscreen: { title: 'Phim tràn màn hình', body: 'Các nút điều khiển mờ dần, chỉ còn lại thước phim. Di chuột để xem trước khung hình hoặc đổi tốc độ phát từ 0,5× đến 2×.' },
    island: { title: 'Dynamic Island', body: 'Bài đang phát, hàng chờ và âm lượng thả xuống từ tai thỏ MacBook, ngay trên ứng dụng bạn đang dùng. Màn hình không có tai thỏ sẽ hiện một thanh nổi.' },
    queue: { title: 'Ưu tiên bài bạn chọn', body: 'Kéo thả để sắp xếp thứ tự phát. Auto-Mix chỉ bắt đầu khi bạn nghe hết những bài đã chọn.' },
    inspector: { title: 'Chương và bình luận', body: 'Chuyển đến một mốc thời gian, lưu ảnh bìa hoặc đọc bình luận mới nhất trên YouTube ngay trong trình phát.' },
    vault: { title: 'Nghe riêng tư', body: 'Cookie tài khoản nằm trong kho khóa của hệ điều hành. Chế độ ẩn danh bỏ thông tin đăng nhập khỏi yêu cầu và tạm ngừng lưu lịch sử trên máy.' },
    pipeline: { title: 'Xử lý âm thanh', body: 'Zeflux xử lý âm thanh 64 bit và dùng FFT 2.048 điểm để đồng bộ hình ảnh theo từng khung hình qua Metal, Vulkan hoặc DirectX 12.' },
  },
  benchmarks: {
    title: 'Hiệu năng', emphasis: 'thực tế',
    hardware: en.benchmarks.hardware, compare: 'So sánh với', metric: 'Chỉ số', report: 'Báo cáo đầy đủ',
    release: {
      name: 'So với Zeflux 0.7.3', ours: 'Bản mới', other: 'Zeflux 0.7.3',
      labels: [
        'Điện năng CPU khi nghe nhạc ở trang Xem', 'Như trên, mở thêm cửa sổ nổi', 'Cuộn qua 300 video',
        'Bộ nhớ khi mở 300 video', 'Điện năng CPU khi xem video 1080p',
      ],
      note: 'Điện năng là mức năng lượng macOS tính cho ứng dụng mỗi giây.',
    },
    browser: {
      name: 'So với Chrome / Electron', ours: 'Zeflux', other: 'Chrome / Electron',
      labels: ['Bộ nhớ khi xem video', 'Thời gian bắt đầu phát', 'Bộ cài macOS', 'CPU khi phát'],
      note: 'Khi nghe nhạc, Zeflux dùng 233 MB bộ nhớ. Khi nghỉ, mức sử dụng CPU giảm còn 0–0,4%.',
    },
  },
  download: {
    title: 'Tải', emphasis: 'Zeflux',
    lead: 'Xem YouTube và nghe YouTube Music trên máy tính. Đã tích hợp FFmpeg, không cần cài Python.',
    desktop: 'Chọn phiên bản phù hợp với máy tính của bạn.',
    platforms: {
      macos: en.download.platforms.macos,
      windows: { name: 'Windows', subtitle: 'Windows 10 / 11 · x64', primary: 'Bản cài đặt (.exe)', secondary: 'Bản chạy trực tiếp (.zip)' },
      linux: { name: 'Linux', subtitle: 'Linux · x64', primary: 'Gói Debian (.deb)', secondary: 'Gói nén (.tar.gz)' },
    },
    gatekeeperNote: 'Lần đầu khởi chạy, bạn có thể cần nhấn chuột phải vào Zeflux.app rồi chọn Mở.',
    releases: 'Bản phát hành và mã kiểm tra', changelog: 'Nhật ký thay đổi', back: 'Về đầu trang',
  },
};

export const TRANSLATIONS: Record<Locale, TranslationSchema> = { en, vi };
