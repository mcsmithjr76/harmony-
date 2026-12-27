import React, { useEffect, useMemo, useState } from 'react';
import {
  BatteryCharging,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Download,
  Pause,
  Play,
  Search,
  Signal,
  SkipForward,
  SlidersHorizontal,
  Wifi,
  X,
} from 'lucide-react';
import {
  AppDefinition,
  ControlState,
  DebugSettings,
  FolderDefinition,
  LauncherConfig,
  StudioTab,
} from '../types/launcher';
import {
  APP_CATALOG,
  DOCK_APP_IDS,
  LARGE_FOLDERS,
  PAGE_1_APP_IDS,
  PAGE_2_APP_IDS,
  WALLPAPER_PRESETS,
  getAppById,
} from '../data/presets';
import { HarmonyIcon } from './HarmonyIcon';
import { ControlCenter } from './ControlCenter';
import { DebugOverlay } from './DebugOverlay';

interface LauncherPhoneProps {
  config: LauncherConfig;
  debug: DebugSettings;
  control: ControlState;
  onControlChange: (patch: Partial<ControlState>, label: string) => void;
  onConfigChange: (patch: Partial<LauncherConfig>, label: string) => void;
  onLog: (type: 'tap' | 'launch' | 'theme' | 'system' | 'control', message: string) => void;
  onNavigateTab: (tab: StudioTab) => void;
  onDownloadZip: () => void;
  fps: number;
  frameTimeMs: number;
  fpsHistory: number[];
  fullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const LauncherPhone: React.FC<LauncherPhoneProps> = ({
  config,
  debug,
  control,
  onControlChange,
  onConfigChange,
  onLog,
  onNavigateTab,
  onDownloadZip,
  fps,
  frameTimeMs,
  fpsHistory,
  fullscreen = false,
}) => {
  const [page, setPage] = useState<0 | 1>(0);
  const [controlOpen, setControlOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolder, setExpandedFolder] = useState<FolderDefinition | null>(null);
  const [openedApp, setOpenedApp] = useState<AppDefinition | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [lastTouch, setLastTouch] = useState<{ x: number; y: number } | null>(null);
  const [now, setNow] = useState(() => new Date());

  // Mini interactive states inside previewed apps
  const [calcExpr, setCalcExpr] = useState('0');
  const [noteText, setNoteText] = useState(
    'Daftar uji HarmonyOS Debug Launcher:\n- Uji ikon HD squircle\n- Cek blur panel kontrol\n- Ekspor proyek Android 16 (API 36)'
  );

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const activeWallpaper = useMemo(() => {
    if (config.customWallpaperUrl) return config.customWallpaperUrl;
    return (
      WALLPAPER_PRESETS.find((w) => w.id === config.wallpaperId)?.url ??
      WALLPAPER_PRESETS[0].url
    );
  }, [config.wallpaperId, config.customWallpaperUrl]);

  const timeString = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dateString = now.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });

  const iconSize = Math.round((config.gridColumns === 5 ? 44 : 52) * config.iconScale);
  const glassBg = config.darkGlass
    ? 'rgba(15, 23, 42, 0.44)'
    : 'rgba(255, 255, 255, 0.62)';
  const glassText = config.darkGlass ? 'text-white' : 'text-slate-900';
  const glassMuted = config.darkGlass ? 'text-white/70' : 'text-slate-700/80';
  const glassBorder = config.darkGlass
    ? 'border-white/14'
    : 'border-white/60';

  const effectiveBlur = debug.simulateLowEnd ? 0 : config.blurStrength;

  const handleSurfaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setLastTouch({ x, y });
  };

  const launchApp = (app: AppDefinition) => {
    setExpandedFolder(null);
    setSearchOpen(false);
    setOpenedApp(app);
    onLog('launch', `Membuka ${app.name} (${app.packageName})`);
  };

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return APP_CATALOG;
    return APP_CATALOG.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.packageName.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleCalcTap = (key: string) => {
    if (key === 'C') {
      setCalcExpr('0');
      return;
    }
    if (key === '=') {
      try {
        const sanitized = calcExpr.replace(/[^0-9+\-*/.()]/g, '');
        // eslint-disable-next-line no-new-func
        const result = Function(`"use strict"; return (${sanitized || '0'})`)();
        setCalcExpr(Number.isFinite(result) ? String(Number(result.toFixed(6))) : 'Error');
      } catch {
        setCalcExpr('Error');
      }
      return;
    }
    setCalcExpr((prev) => (prev === '0' || prev === 'Error' ? key : prev + key));
  };

  const pageApps = (page === 0 ? PAGE_1_APP_IDS : PAGE_2_APP_IDS)
    .map(getAppById)
    .filter((x): x is AppDefinition => Boolean(x));

  const folderForPage = LARGE_FOLDERS.find((f) => f.page === page);

  const wrapperClasses = fullscreen
    ? 'relative w-full h-[100dvh] overflow-hidden select-none'
    : 'relative w-full max-w-[388px] h-[792px] mx-auto rounded-[48px] border-[10px] border-[#191d27] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.85)] overflow-hidden select-none ring-1 ring-white/10';

  return (
    <div
      className={`${wrapperClasses} ${debug.showLayoutBounds ? 'launcher-debug-bounds' : ''}`}
      onClick={handleSurfaceClick}
      data-debug-node="launcher-root"
    >
      {/* Wallpaper Backdrop */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950"
        style={{
          filter: `brightness(${control.brightness / 100})`,
        }}
      >
        <img
          src={activeWallpaper}
          alt="Wallpaper HarmonyOS"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500"
          style={{
            transform: controlOpen || expandedFolder || searchOpen ? 'scale(1.06)' : 'scale(1)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/32 via-transparent to-black/48" />
      </div>

      {/* Status Bar (Tap right side for Control Center) */}
      <div
        data-debug-node="status-bar"
        className="relative z-20 flex items-center justify-between px-6 pt-3 pb-2 text-white text-xs font-medium"
      >
        <button
          onClick={() => {
            onLog('tap', 'Status bar kiri diketuk');
            setSearchOpen(true);
          }}
          className="font-mono tabular-nums tracking-tight cursor-pointer hover:opacity-80"
        >
          {timeString}
        </button>

        {/* Subtle camera cutout on framed mode */}
        {!fullscreen && (
          <div className="w-16 h-4 rounded-full bg-black/80 border border-white/8" aria-hidden="true" />
        )}

        <button
          onClick={() => {
            setControlOpen(true);
            onLog('control', 'Pusat Kontrol dibuka');
          }}
          className="flex items-center gap-1.5 cursor-pointer hover:opacity-80"
          aria-label="Buka Pusat Kontrol"
        >
          <Signal size={13} className={control.cellular && !control.airplane ? 'opacity-100' : 'opacity-35'} />
          <Wifi size={13} className={control.wifi && !control.airplane ? 'opacity-100' : 'opacity-35'} />
          <div className="flex items-center gap-0.5 text-[10px] font-mono tabular-nums">
            <BatteryCharging size={14} />
            <span>89</span>
          </div>
        </button>
      </div>

      {/* Debug HUD Overlay */}
      <DebugOverlay
        settings={debug}
        config={config}
        fps={fps}
        frameTimeMs={frameTimeMs}
        history={fpsHistory}
        lastTouch={lastTouch}
      />

      {/* Main Home Screen Content */}
      <div className="relative z-10 flex flex-col justify-between h-[calc(100%-36px)] px-4 pb-3 pt-2">
        <div className="space-y-4 overflow-y-auto thin-scroll pb-2">
          {/* Page 1: Weather/Clock Atomic Service Card */}
          {page === 0 ? (
            <div className="grid grid-cols-2 gap-3" data-debug-node="widgets-row">
              <button
                onClick={() => {
                  const wApp = getAppById('weather');
                  if (wApp) launchApp(wApp);
                }}
                className={`col-span-2 rounded-[26px] border ${glassBorder} p-4 text-left flex items-center justify-between transition-transform active:scale-[0.99] cursor-pointer ${glassText}`}
                style={{
                  backgroundColor: glassBg,
                  backdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
                  WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
                }}
              >
                <div>
                  <div className="text-[42px] font-semibold leading-none tracking-tight font-display tabular-nums">
                    {timeString}
                  </div>
                  <div className={`text-xs mt-1.5 capitalize ${glassMuted}`}>
                    {dateString} · Jakarta
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex items-center gap-1.5">
                    <CloudSun size={24} className="text-amber-300" />
                    <span className="text-2xl font-semibold tabular-nums">30°</span>
                  </div>
                  <span className={`text-[11px] mt-1 ${glassMuted}`}>Cerah berawan</span>
                </div>
              </button>

              {/* Compact Music Service Card */}
              <div
                className={`col-span-2 rounded-[22px] border ${glassBorder} px-4 py-3 flex items-center justify-between ${glassText}`}
                style={{
                  backgroundColor: glassBg,
                  backdropFilter: `blur(${effectiveBlur}px) saturate(155%)`,
                  WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(155%)`,
                }}
              >
                <div className="min-w-0 pr-3">
                  <div className="text-xs font-semibold truncate">Midnight Silk</div>
                  <div className={`text-[11px] truncate ${glassMuted}`}>Audio Spasial · {control.volume}%</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setIsPlaying(!isPlaying);
                      onLog('control', isPlaying ? 'Musik dijeda' : 'Musik diputar');
                    }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white transition-transform active:scale-95 cursor-pointer"
                    style={{ backgroundColor: config.accentColor }}
                    aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
                  >
                    {isPlaying ? <Pause size={15} fill="currentColor" /> : <Play size={15} className="ml-0.5" fill="currentColor" />}
                  </button>
                  <button
                    onClick={() => onLog('control', 'Lagu berikutnya dipilih')}
                    className={`w-9 h-9 rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center cursor-pointer ${glassText}`}
                    aria-label="Lagu berikutnya"
                  >
                    <SkipForward size={14} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Page 2: HarmonyOS Debug & Android 16 Status Service Card */
            <div
              data-debug-node="debug-card"
              className={`rounded-[26px] border ${glassBorder} p-4 ${glassText}`}
              style={{
                backgroundColor: glassBg,
                backdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
                WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
              }}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="text-sm font-semibold font-display">Inspektor Android 16</div>
                  <div className={`text-[11px] ${glassMuted}`}>
                    API 36 · Ikon {config.iconPack} · {config.gridColumns} kolom
                  </div>
                </div>
                <button
                  onClick={() => onNavigateTab('debug')}
                  className="px-2.5 py-1.5 rounded-xl bg-white/14 hover:bg-white/22 text-[11px] font-medium cursor-pointer"
                >
                  Konsol
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-2xl bg-black/20 py-2">
                  <div className="text-base font-semibold font-mono tabular-nums text-sky-300">{fps}</div>
                  <div className="text-[10px] text-white/65">FPS</div>
                </div>
                <div className="rounded-2xl bg-black/20 py-2">
                  <div className="text-base font-semibold font-mono tabular-nums">{frameTimeMs.toFixed(1)}</div>
                  <div className="text-[10px] text-white/65">ms/frame</div>
                </div>
                <div className="rounded-2xl bg-black/20 py-2">
                  <div className="text-base font-semibold font-mono tabular-nums">{effectiveBlur}px</div>
                  <div className="text-[10px] text-white/65">Blur</div>
                </div>
              </div>
            </div>
          )}

          {/* Large Folder + App Grid Layout */}
          <div className="grid grid-cols-2 gap-3" data-debug-node="large-folder-row">
            {folderForPage && (
              <div
                className={`col-span-2 rounded-[26px] border ${glassBorder} p-3.5 ${glassText}`}
                style={{
                  backgroundColor: glassBg,
                  backdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
                  WebkitBackdropFilter: `blur(${effectiveBlur}px) saturate(160%)`,
                }}
              >
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <button
                    onClick={() => {
                      setExpandedFolder(folderForPage);
                      onLog('tap', `Folder besar dibuka: ${folderForPage.name}`);
                    }}
                    className="text-xs font-semibold hover:opacity-80 cursor-pointer"
                  >
                    {folderForPage.name}
                  </button>
                  <button
                    onClick={() => setExpandedFolder(folderForPage)}
                    className={`text-[11px] hover:underline cursor-pointer ${glassMuted}`}
                  >
                    Lihat semua ({folderForPage.appIds.length})
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {folderForPage.appIds.slice(0, 4).map((id) => {
                    const app = getAppById(id);
                    if (!app) return null;
                    return (
                      <button
                        key={app.id}
                        onClick={() => launchApp(app)}
                        className="flex flex-col items-center gap-1 group cursor-pointer active:scale-95 transition-transform"
                      >
                        <HarmonyIcon
                          app={app}
                          pack={config.iconPack}
                          shape={config.iconShape}
                          size={44}
                          showBadge={config.showBadges}
                          accentColor={config.accentColor}
                        />
                        {config.showLabels && (
                          <span className="text-[10px] truncate max-w-full drop-shadow-sm">
                            {app.name}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Primary App Grid */}
          <div
            data-debug-node="app-grid"
            className="grid gap-y-4 gap-x-2 pt-1"
            style={{
              gridTemplateColumns: `repeat(${config.gridColumns}, minmax(0, 1fr))`,
            }}
          >
            {pageApps.map((app) => (
              <button
                key={app.id}
                onClick={() => launchApp(app)}
                className="flex flex-col items-center gap-1.5 group cursor-pointer active:scale-95 transition-transform"
              >
                <HarmonyIcon
                  app={app}
                  pack={config.iconPack}
                  shape={config.iconShape}
                  size={iconSize}
                  showBadge={config.showBadges}
                  accentColor={config.accentColor}
                />
                {config.showLabels && (
                  <span className="text-[11px] text-white font-medium truncate max-w-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
                    {app.name}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Area: Search pill + Page Switcher + Dock */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setPage(0)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                page === 0 ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/65'
              }`}
              aria-label="Halaman 1"
            />
            <button
              onClick={() => setPage(1)}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                page === 1 ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/65'
              }`}
              aria-label="Halaman 2"
            />
            <button
              onClick={() => setSearchOpen(true)}
              className="ml-2 px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-[10px] font-medium flex items-center gap-1 backdrop-blur-md cursor-pointer"
            >
              <Search size={11} />
              <span>Cari</span>
            </button>
            <button
              onClick={() => setPage(page === 0 ? 1 : 0)}
              className="p-1 rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer"
              aria-label="Pindah halaman"
            >
              {page === 0 ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
            </button>
          </div>

          {/* HarmonyOS Frosted Dock */}
          <div
            data-debug-node="dock"
            className={`rounded-[28px] border ${glassBorder} px-4 py-2.5 flex items-center justify-around`}
            style={{
              backgroundColor: glassBg,
              backdropFilter: `blur(${Math.max(12, effectiveBlur)}px) saturate(170%)`,
              WebkitBackdropFilter: `blur(${Math.max(12, effectiveBlur)}px) saturate(170%)`,
            }}
          >
            {DOCK_APP_IDS.map((id) => {
              const app = getAppById(id);
              if (!app) return null;
              return (
                <button
                  key={app.id}
                  onClick={() => launchApp(app)}
                  className="flex items-center justify-center active:scale-90 transition-transform cursor-pointer"
                  aria-label={app.name}
                >
                  <HarmonyIcon
                    app={app}
                    pack={config.iconPack}
                    shape={config.iconShape}
                    size={50}
                    showBadge={config.showBadges}
                    accentColor={config.accentColor}
                  />
                </button>
              );
            })}
          </div>

          {/* Gesture Home Bar */}
          <div className="flex justify-center pt-0.5">
            <button
              onClick={() => {
                setOpenedApp(null);
                setExpandedFolder(null);
                setSearchOpen(false);
                setControlOpen(false);
              }}
              className="w-28 h-1 rounded-full bg-white/55 hover:bg-white/80 cursor-pointer"
              aria-label="Layar utama"
            />
          </div>
        </div>
      </div>

      {/* Expanded Large Folder Overlay */}
      {expandedFolder && (
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 animate-fade-in"
          style={{
            backgroundColor: 'rgba(8, 12, 22, 0.72)',
            backdropFilter: `blur(${Math.max(18, effectiveBlur)}px)`,
            WebkitBackdropFilter: `blur(${Math.max(18, effectiveBlur)}px)`,
          }}
          onClick={() => setExpandedFolder(null)}
        >
          <div
            className="w-full rounded-[32px] bg-white/12 border border-white/18 p-5 animate-spring-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5 px-1 text-white">
              <h3 className="text-base font-semibold font-display">{expandedFolder.name}</h3>
              <button
                onClick={() => setExpandedFolder(null)}
                className="w-8 h-8 rounded-full bg-white/14 hover:bg-white/24 flex items-center justify-center cursor-pointer"
                aria-label="Tutup folder"
              >
                <X size={15} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-y-5 gap-x-3">
              {expandedFolder.appIds.map((id) => {
                const app = getAppById(id);
                if (!app) return null;
                return (
                  <button
                    key={app.id}
                    onClick={() => launchApp(app)}
                    className="flex flex-col items-center gap-1.5 text-white cursor-pointer active:scale-95 transition-transform"
                  >
                    <HarmonyIcon
                      app={app}
                      pack={config.iconPack}
                      shape={config.iconShape}
                      size={52}
                      showBadge={config.showBadges}
                      accentColor={config.accentColor}
                    />
                    <span className="text-[11px] truncate max-w-full">{app.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Search / App Drawer Overlay */}
      {searchOpen && (
        <div
          className="absolute inset-0 z-30 flex flex-col p-4 animate-fade-in text-white"
          style={{
            backgroundColor: 'rgba(8, 12, 22, 0.86)',
            backdropFilter: `blur(${Math.max(18, effectiveBlur)}px)`,
            WebkitBackdropFilter: `blur(${Math.max(18, effectiveBlur)}px)`,
          }}
        >
          <div className="flex items-center gap-2 mb-4 pt-2">
            <div className="flex-1 flex items-center gap-2 rounded-2xl bg-white/12 border border-white/15 px-3 py-2.5">
              <Search size={16} className="text-white/60 shrink-0" />
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari aplikasi atau paket..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/45 outline-none"
              />
            </div>
            <button
              onClick={() => {
                setSearchOpen(false);
                setSearchQuery('');
              }}
              className="px-3 py-2 text-xs font-medium text-white/80 hover:text-white cursor-pointer"
            >
              Batal
            </button>
          </div>
          <div className="grid grid-cols-4 gap-y-4 gap-x-2 overflow-y-auto thin-scroll pb-6">
            {filteredApps.map((app) => (
              <button
                key={app.id}
                onClick={() => launchApp(app)}
                className="flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform"
              >
                <HarmonyIcon
                  app={app}
                  pack={config.iconPack}
                  shape={config.iconShape}
                  size={48}
                  showBadge={config.showBadges}
                  accentColor={config.accentColor}
                />
                <span className="text-[11px] truncate max-w-full">{app.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive App Screen Preview */}
      {openedApp && (
        <div className="absolute inset-0 z-40 flex flex-col bg-[#0c111d] text-white animate-spring-in">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2.5 min-w-0">
              <HarmonyIcon
                app={openedApp}
                pack={config.iconPack}
                shape={config.iconShape}
                size={30}
                accentColor={config.accentColor}
              />
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{openedApp.name}</div>
                <div className="text-[10px] font-mono text-slate-400 truncate">
                  {openedApp.packageName}
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpenedApp(null)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              aria-label="Tutup aplikasi"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4 thin-scroll">
            {openedApp.id === 'calculator' ? (
              <div className="flex flex-col h-full justify-end space-y-3">
                <div className="text-right text-4xl font-mono tabular-nums py-6 px-2 truncate">
                  {calcExpr}
                </div>
                <div className="grid grid-cols-4 gap-2.5">
                  {['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', '='].map(
                    (key) => (
                      <button
                        key={key}
                        onClick={() => handleCalcTap(key)}
                        className={`h-14 rounded-2xl text-lg font-medium cursor-pointer active:scale-95 transition-transform ${
                          key === '='
                            ? 'col-span-2 text-white'
                            : 'bg-white/10 hover:bg-white/16 text-white'
                        }`}
                        style={key === '=' ? { backgroundColor: config.accentColor } : undefined}
                      >
                        {key}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : openedApp.id === 'notes' ? (
              <div className="space-y-3">
                <div className="text-xs text-slate-400">Catatan lokal cepat</div>
                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  rows={14}
                  className="w-full rounded-2xl bg-white/8 border border-white/12 p-4 text-sm text-white outline-none focus:border-sky-500 resize-none leading-relaxed"
                />
              </div>
            ) : openedApp.id === 'gallery' ? (
              <div className="space-y-3">
                <div className="text-xs text-slate-400">Pilih wallpaper untuk langsung diterapkan:</div>
                <div className="grid grid-cols-2 gap-3">
                  {WALLPAPER_PRESETS.map((wp) => (
                    <button
                      key={wp.id}
                      onClick={() => {
                        onConfigChange({ wallpaperId: wp.id, customWallpaperUrl: null }, `Wallpaper diganti ke ${wp.name}`);
                      }}
                      className={`rounded-2xl overflow-hidden border text-left cursor-pointer ${
                        config.wallpaperId === wp.id && !config.customWallpaperUrl
                          ? 'border-sky-400'
                          : 'border-white/12'
                      }`}
                    >
                      <img
                        src={wp.url}
                        alt={wp.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-36 object-cover"
                      />
                      <div className="p-2 text-xs font-medium bg-white/5">{wp.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
                  <div className="text-sm font-medium mb-1">Tentang {openedApp.name}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{openedApp.description}</p>
                </div>

                {(openedApp.id === 'themes' || openedApp.id === 'settings') && (
                  <button
                    onClick={() => {
                      setOpenedApp(null);
                      onNavigateTab('theme');
                    }}
                    className="w-full py-3 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    <SlidersHorizontal size={16} />
                    <span>Buka Tema & Ikon Studio</span>
                  </button>
                )}

                {openedApp.id === 'debug' && (
                  <button
                    onClick={() => {
                      setOpenedApp(null);
                      onNavigateTab('debug');
                    }}
                    className="w-full py-3 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    <span>Buka Konsol Debug Lengkap</span>
                  </button>
                )}

                {openedApp.id === 'store' && (
                  <button
                    onClick={() => {
                      onDownloadZip();
                      onLog('system', 'Mengunduh proyek Android 16 (.zip)');
                    }}
                    className="w-full py-3 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: config.accentColor }}
                  >
                    <Download size={16} />
                    <span>Unduh Proyek APK Android 16</span>
                  </button>
                )}

                <div className="rounded-2xl bg-white/5 border border-white/8 p-4 space-y-2 text-xs text-slate-300 font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Kategori</span>
                    <span>{openedApp.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Paket Ikon</span>
                    <span>{config.iconPack}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Target SDK</span>
                    <span>Android 16 (API 36)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setOpenedApp(null)}
            className="w-full py-3 flex justify-center cursor-pointer"
            aria-label="Kembali ke beranda"
          >
            <span className="w-28 h-1 rounded-full bg-white/50" />
          </button>
        </div>
      )}

      {/* Control Center */}
      <ControlCenter
        open={controlOpen}
        onClose={() => setControlOpen(false)}
        state={control}
        onChange={onControlChange}
        accentColor={config.accentColor}
        blurStrength={effectiveBlur}
      />
    </div>
  );
};
