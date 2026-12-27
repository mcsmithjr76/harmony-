export type IconPackId = 'classic' | 'glass' | 'obsidian' | 'ceramic';
export type IconShapeId = 'squircle' | 'rounded' | 'circle' | 'sharp';
export type StudioTab = 'launcher' | 'theme' | 'debug' | 'android';

export interface WallpaperPreset {
  id: string;
  name: string;
  subtitle: string;
  url: string;
  accentDefault: string;
  surfaceMode: 'dark' | 'light';
}

export interface AccentPreset {
  id: string;
  name: string;
  hex: string;
}

export interface IconPackDef {
  id: IconPackId;
  name: string;
  description: string;
}

export interface LauncherConfig {
  wallpaperId: string;
  customWallpaperUrl: string | null;
  iconPack: IconPackId;
  iconShape: IconShapeId;
  iconScale: number; // 0.88 - 1.15
  gridColumns: 4 | 5;
  blurStrength: number; // 0 - 32 px
  showLabels: boolean;
  showBadges: boolean;
  accentColor: string;
  darkGlass: boolean;
  widgetStyle: 'glass' | 'solid' | 'minimal';
}

export interface DebugSettings {
  showHud: boolean;
  showLayoutBounds: boolean;
  showTouchCrosshair: boolean;
  showGridOverlay: boolean;
  simulateLowEnd: boolean;
}

export interface DebugLogEntry {
  id: string;
  time: string;
  type: 'tap' | 'launch' | 'theme' | 'system' | 'control';
  message: string;
}

export interface AppDefinition {
  id: string;
  name: string;
  category: 'Sistem' | 'Sosial' | 'Media' | 'Produktivitas' | 'Alat';
  iconKey: string;
  gradient: [string, string];
  badge?: number;
  description: string;
  packageName: string;
}

export interface FolderDefinition {
  id: string;
  name: string;
  appIds: string[];
  page: 0 | 1;
}

export interface ControlState {
  wifi: boolean;
  bluetooth: boolean;
  cellular: boolean;
  airplane: boolean;
  flashlight: boolean;
  darkMode: boolean;
  autoRotate: boolean;
  location: boolean;
  brightness: number;
  volume: number;
  activeDevice: string;
}
