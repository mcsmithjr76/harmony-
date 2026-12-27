import {
  AccentPreset,
  AppDefinition,
  FolderDefinition,
  IconPackDef,
  LauncherConfig,
  WallpaperPreset,
} from '../types/launcher';

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'silk-azure',
    name: 'Silk Azure',
    subtitle: 'Gelombang kaca biru safir',
    url: '/src/assets/images/wallpaper_silk_azure_1798390389030.jpg',
    accentDefault: '#0A59F7',
    surfaceMode: 'dark',
  },
  {
    id: 'amber-horizon',
    name: 'Amber Horizon',
    subtitle: 'Lengkungan kaca emas hangat',
    url: '/src/assets/images/wallpaper_amber_horizon_1798390386685.jpg',
    accentDefault: '#D97706',
    surfaceMode: 'dark',
  },
  {
    id: 'obsidian-titanium',
    name: 'Obsidian Titanium',
    subtitle: 'Titanium gelap khusus AMOLED',
    url: '/src/assets/images/wallpaper_obsidian_titanium_1798390388440.jpg',
    accentDefault: '#38BDF8',
    surfaceMode: 'dark',
  },
  {
    id: 'emerald-mist',
    name: 'Emerald Mist',
    subtitle: 'Kabut giok lembut dan tenang',
    url: '/src/assets/images/wallpaper_emerald_mist_1798390389088.jpg',
    accentDefault: '#0F766E',
    surfaceMode: 'light',
  },
];

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'harmony-blue', name: 'Harmony Blue', hex: '#0A59F7' },
  { id: 'sky-cyan', name: 'Optical Cyan', hex: '#0284C7' },
  { id: 'jade', name: 'Jade Teal', hex: '#0D9488' },
  { id: 'amber', name: 'Warm Amber', hex: '#D97706' },
  { id: 'crimson', name: 'Silk Crimson', hex: '#DC2626' },
  { id: 'graphite', name: 'Titanium', hex: '#64748B' },
];

export const ICON_PACKS: IconPackDef[] = [
  {
    id: 'classic',
    name: 'Harmony Classic HD',
    description: 'Gradasi optik cerah dengan lapisan bayangan halus khas HarmonyOS terbaru.',
  },
  {
    id: 'glass',
    name: 'Frosted Glass HD',
    description: 'Permukaan kaca buram transparan dengan pantulan tepi lembut di atas wallpaper.',
  },
  {
    id: 'obsidian',
    name: 'Obsidian Dark HD',
    description: 'Latar batu tulis gelap kontras tinggi untuk layar AMOLED hemat daya.',
  },
  {
    id: 'ceramic',
    name: 'Minimal Ceramic HD',
    description: 'Sentuhan keramik matte bersih dengan simbol garis tegas dan ringan.',
  },
];

export const DEFAULT_CONFIG: LauncherConfig = {
  wallpaperId: 'silk-azure',
  customWallpaperUrl: null,
  iconPack: 'classic',
  iconShape: 'squircle',
  iconScale: 1,
  gridColumns: 4,
  blurStrength: 20,
  showLabels: true,
  showBadges: true,
  accentColor: '#0A59F7',
  darkGlass: true,
  widgetStyle: 'glass',
};

export const APP_CATALOG: AppDefinition[] = [
  {
    id: 'settings',
    name: 'Pengaturan',
    category: 'Sistem',
    iconKey: 'settings',
    gradient: ['#475569', '#1E293B'],
    description: 'Konfigurasi sistem, tampilan, tema, dan opsi pengembang Android 16.',
    packageName: 'com.harmony.debug.settings',
  },
  {
    id: 'themes',
    name: 'Tema Studio',
    category: 'Sistem',
    iconKey: 'themes',
    gradient: ['#0A59F7', '#0284C7'],
    description: 'Kustomisasi wallpaper, paket ikon HD, bentuk squircle, dan warna aksen.',
    packageName: 'com.harmony.debug.themes',
  },
  {
    id: 'debug',
    name: 'Debug HUD',
    category: 'Sistem',
    iconKey: 'debug',
    gradient: ['#0F766E', '#115E59'],
    description: 'Monitor FPS, frame time, batas layout, dan ekspor log diagnostik.',
    packageName: 'com.harmony.debug.inspector',
  },
  {
    id: 'camera',
    name: 'Kamera',
    category: 'Media',
    iconKey: 'camera',
    gradient: ['#1E293B', '#0F172A'],
    description: 'Pratinjau kamera XMAGE dengan kontrol lensa dan rasio.',
    packageName: 'com.android.camera',
  },
  {
    id: 'gallery',
    name: 'Galeri',
    category: 'Media',
    iconKey: 'gallery',
    gradient: ['#EA580C', '#C2410C'],
    description: 'Koleksi foto, wallpaper lokal, dan pratinjau warna dominan.',
    packageName: 'com.harmony.gallery',
  },
  {
    id: 'weather',
    name: 'Cuaca',
    category: 'Sistem',
    iconKey: 'weather',
    gradient: ['#0284C7', '#0369A1'],
    description: 'Prakiraan cuaca harian, indeks UV, kelembapan, dan angin.',
    packageName: 'com.harmony.weather',
  },
  {
    id: 'music',
    name: 'Musik',
    category: 'Media',
    iconKey: 'music',
    gradient: ['#BE123C', '#9F1239'],
    description: 'Pemutar audio lossless dengan kontrol perangkat super.',
    packageName: 'com.harmony.music',
  },
  {
    id: 'notes',
    name: 'Catatan',
    category: 'Produktivitas',
    iconKey: 'notes',
    gradient: ['#CA8A04', '#A16207'],
    description: 'Catatan cepat tersinkronisasi lokal untuk checklist dan ide.',
    packageName: 'com.harmony.notes',
  },
  {
    id: 'files',
    name: 'File Saya',
    category: 'Alat',
    iconKey: 'files',
    gradient: ['#D97706', '#B45309'],
    description: 'Kelola dokumen, unduhan ZIP proyek Android 16, dan penyimpanan.',
    packageName: 'com.harmony.files',
  },
  {
    id: 'clock',
    name: 'Jam',
    category: 'Alat',
    iconKey: 'clock',
    gradient: ['#334155', '#0F172A'],
    description: 'Alarm, jam dunia, stopwatch, dan timer fokus.',
    packageName: 'com.harmony.clock',
  },
  {
    id: 'calculator',
    name: 'Kalkulator',
    category: 'Alat',
    iconKey: 'calculator',
    gradient: ['#0F172A', '#334155'],
    description: 'Kalkulator standar dengan perhitungan cepat dan riwayat.',
    packageName: 'com.harmony.calculator',
  },
  {
    id: 'calendar',
    name: 'Kalender',
    category: 'Produktivitas',
    iconKey: 'calendar',
    gradient: ['#DC2626', '#991B1B'],
    description: 'Jadwal harian, pengingat agenda, dan tampilan bulan.',
    packageName: 'com.harmony.calendar',
  },
  {
    id: 'mail',
    name: 'Email',
    category: 'Produktivitas',
    iconKey: 'mail',
    gradient: ['#2563EB', '#1D4ED8'],
    badge: 3,
    description: 'Kotak masuk terpadu untuk komunikasi kerja dan pribadi.',
    packageName: 'com.harmony.mail',
  },
  {
    id: 'maps',
    name: 'Peta',
    category: 'Alat',
    iconKey: 'maps',
    gradient: ['#059669', '#047857'],
    description: 'Navigasi rute kota, lalu lintas, dan lokasi sekitar.',
    packageName: 'com.harmony.maps',
  },
  {
    id: 'chat',
    name: 'Obrolan',
    category: 'Sosial',
    iconKey: 'chat',
    gradient: ['#16A34A', '#15803D'],
    badge: 5,
    description: 'Pesan instan terenkripsi dengan berbagi media HD.',
    packageName: 'com.harmony.chat',
  },
  {
    id: 'video',
    name: 'Video',
    category: 'Media',
    iconKey: 'video',
    gradient: ['#7C3AED', '#5B21B6'],
    description: 'Pemutar video HDR dan koleksi rekaman lokal.',
    packageName: 'com.harmony.video',
  },
  {
    id: 'compass',
    name: 'Kompas',
    category: 'Alat',
    iconKey: 'compass',
    gradient: ['#0E7490', '#155E75'],
    description: 'Penunjuk arah mata angin, elevasi, dan koordinat.',
    packageName: 'com.harmony.compass',
  },
  {
    id: 'security',
    name: 'Keamanan',
    category: 'Sistem',
    iconKey: 'security',
    gradient: ['#0284C7', '#1E40AF'],
    description: 'Pemindai izin aplikasi, privasi Android 16, dan optimasi RAM.',
    packageName: 'com.harmony.optimizer',
  },
  // Dock apps
  {
    id: 'phone',
    name: 'Telepon',
    category: 'Sosial',
    iconKey: 'phone',
    gradient: ['#16A34A', '#15803D'],
    description: 'Panggilan HD, log telepon, dan kontak favorit.',
    packageName: 'com.android.dialer',
  },
  {
    id: 'messages',
    name: 'Pesan',
    category: 'Sosial',
    iconKey: 'messages',
    gradient: ['#0A59F7', '#1D4ED8'],
    badge: 2,
    description: 'SMS, RCS, dan pesan cerdas.',
    packageName: 'com.android.messaging',
  },
  {
    id: 'browser',
    name: 'Browser',
    category: 'Alat',
    iconKey: 'browser',
    gradient: ['#0284C7', '#0A59F7'],
    description: 'Peramban web cepat dengan pemblokir pelacak.',
    packageName: 'com.harmony.browser',
  },
  {
    id: 'store',
    name: 'Apk & PWA',
    category: 'Sistem',
    iconKey: 'store',
    gradient: ['#2563EB', '#0E7490'],
    description: 'Unduh proyek Android 16 (.zip) dan pasang versi PWA.',
    packageName: 'com.harmony.export',
  },
];

export const DOCK_APP_IDS = ['phone', 'messages', 'browser', 'camera'];

export const PAGE_1_APP_IDS = [
  'themes',
  'settings',
  'gallery',
  'debug',
  'notes',
  'files',
  'calendar',
  'store',
];

export const PAGE_2_APP_IDS = [
  'mail',
  'maps',
  'security',
  'clock',
  'calculator',
  'compass',
  'weather',
  'music',
];

export const LARGE_FOLDERS: FolderDefinition[] = [
  {
    id: 'folder-social',
    name: 'Sosial & Media',
    appIds: ['chat', 'video', 'music', 'gallery', 'mail', 'messages', 'browser', 'maps'],
    page: 0,
  },
  {
    id: 'folder-tools',
    name: 'Alat Debug',
    appIds: ['debug', 'security', 'files', 'calculator', 'compass', 'clock', 'settings', 'store'],
    page: 1,
  },
];

export const SUPER_DEVICES = [
  { id: 'phone', label: 'Ponsel Ini', spec: 'Android 16' },
  { id: 'pad', label: 'MatePad', spec: 'Tersambung' },
  { id: 'buds', label: 'FreeBuds Pro', spec: 'Audio HD' },
  { id: 'watch', label: 'Watch GT', spec: '92%' },
];

export function getAppById(id: string): AppDefinition | undefined {
  return APP_CATALOG.find((a) => a.id === id);
}

export function getIconBorderRadius(shape: LauncherConfig['iconShape'], size: number): number {
  switch (shape) {
    case 'circle':
      return size / 2;
    case 'rounded':
      return Math.round(size * 0.22);
    case 'sharp':
      return Math.round(size * 0.12);
    case 'squircle':
    default:
      return Math.round(size * 0.27);
  }
}
