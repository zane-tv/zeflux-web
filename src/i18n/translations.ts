import type { Locale } from '../types/studio';

const en = {
  meta: {
    title: 'Zeflux — Sound in motion',
    skipToContent: 'Skip to main content',
  },
  nav: {
    showcase: 'Overview', studio: 'Audio Lab', features: 'Features', benchmarks: 'Performance',
    download: 'Download', atmosphereLabel: 'Change theme', menuOpen: 'Open menu', menuClose: 'Close menu',
  },
  atmospheres: { obsidian: 'Obsidian', 'dark-glass': 'Dark Glass', light: 'Light' },
  audioError: 'Audio couldn’t start. Allow sound in your browser and try again.',
  play: 'Listen now', stop: 'Stop audio', previous: 'Previous', next: 'Next', close: 'Close', expand: 'Enlarge image',
  hero: {
    title: 'Sound in', emphasis: 'motion',
    lead: 'YouTube and YouTube Music, together in one native desktop app.',
    explore: 'Explore Zeflux', scene: 'Visual scene', cinema: 'Cinema',
    pause: 'Pause motion', resume: 'Resume motion',
  },
  showcase: {
    title: 'Your listening', emphasis: 'room',
    views: { watch: 'Watch', 'listen-home': 'Listen', 'stage-studio': 'Studio', 'stage-pulse': 'Pulse', 'inspector-info': 'Inspector', 'settings-modal': 'Settings' },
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
    queue: { title: 'Your queue first', body: 'Drag your picks into order. Auto-Mix waits until the last track you chose finishes.' },
    inspector: { title: 'Chapters and comments', body: 'Jump to a timestamp, save a thumbnail or read the latest YouTube comments without leaving the player.' },
    vault: { title: 'Private listening', body: 'Account cookies stay in your system keychain. Incognito mode drops account credentials from requests and pauses local history.' },
    pulse: { title: 'Pulse visualizer', body: 'A spinning record and 64 frequency bands move with the sound. Pulse draws them as vectors, without GPU shaders.' },
    pipeline: { title: 'Studio processing', body: 'Zeflux processes audio at 64-bit precision and maps it to each frame using a 2,048-point FFT. Visuals run on Metal, Vulkan or DirectX 12.' },
  },
  benchmarks: {
    title: 'Playback,', emphasis: 'measured',
    hardware: 'Apple M1 · 16 GB · macOS · 1600 × 900 Retina',
    labels: ['Memory during video playback', 'Time to playback', 'macOS installer', 'CPU during playback'],
    compare: 'Chrome / Electron', metric: 'Measurement',
    detail: 'Audio playback uses 233 MB of memory. At idle, CPU usage falls to 0–0.4%.',
    frame: 'Frame time', budget: '120 Hz budget',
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
    showcase: 'Giao diện', studio: 'Phòng thu', features: 'Tính năng', benchmarks: 'Hiệu năng',
    download: 'Tải về', atmosphereLabel: 'Đổi giao diện', menuOpen: 'Mở trình đơn', menuClose: 'Đóng trình đơn',
  },
  atmospheres: { obsidian: 'Obsidian', 'dark-glass': 'Kính tối', light: 'Sáng' },
  audioError: 'Không thể phát âm thanh. Hãy cho phép trình duyệt phát tiếng rồi thử lại.',
  play: 'Nghe thử', stop: 'Dừng phát', previous: 'Trước', next: 'Sau', close: 'Đóng', expand: 'Phóng to ảnh',
  hero: {
    title: 'Thanh âm', emphasis: 'chuyển động',
    lead: 'Xem YouTube và nghe YouTube Music trong cùng một ứng dụng trên máy tính.',
    explore: 'Khám phá Zeflux', scene: 'Khung cảnh', cinema: 'Điện ảnh',
    pause: 'Dừng chuyển động', resume: 'Bật chuyển động',
  },
  showcase: {
    title: 'Góc nghe', emphasis: 'của bạn',
    views: { watch: 'Xem', 'listen-home': 'Nghe', 'stage-studio': 'Phòng thu', 'stage-pulse': 'Pulse', 'inspector-info': 'Thông tin', 'settings-modal': 'Cài đặt' },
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
    queue: { title: 'Ưu tiên bài bạn chọn', body: 'Kéo thả để sắp xếp thứ tự phát. Auto-Mix chỉ bắt đầu khi bạn nghe hết những bài đã chọn.' },
    inspector: { title: 'Chương và bình luận', body: 'Chuyển đến một mốc thời gian, lưu ảnh bìa hoặc đọc bình luận mới nhất trên YouTube ngay trong trình phát.' },
    vault: { title: 'Nghe riêng tư', body: 'Cookie tài khoản nằm trong kho khóa của hệ điều hành. Chế độ ẩn danh bỏ thông tin đăng nhập khỏi yêu cầu và tạm ngừng lưu lịch sử trên máy.' },
    pulse: { title: 'Hiệu ứng Pulse', body: 'Đĩa nhạc xoay giữa 64 dải tần chuyển động theo nhạc. Pulse dùng đồ họa vector, không cần shader GPU.' },
    pipeline: { title: 'Xử lý âm thanh', body: 'Zeflux xử lý âm thanh 64 bit và dùng FFT 2.048 điểm để đồng bộ hình ảnh theo từng khung hình qua Metal, Vulkan hoặc DirectX 12.' },
  },
  benchmarks: {
    title: 'Hiệu năng', emphasis: 'thực tế',
    hardware: en.benchmarks.hardware,
    labels: ['Bộ nhớ khi xem video', 'Thời gian bắt đầu phát', 'Bộ cài macOS', 'CPU khi phát'],
    compare: 'Chrome / Electron', metric: 'Chỉ số',
    detail: 'Khi nghe nhạc, Zeflux dùng 233 MB bộ nhớ. Khi nghỉ, mức sử dụng CPU giảm còn 0–0,4%.',
    frame: 'Thời gian mỗi khung hình', budget: 'Giới hạn 120 Hz',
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
