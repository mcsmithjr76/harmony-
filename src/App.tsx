import React, { useCallback, useEffect, useState } from 'react';
import {
  Bug,
  Download,
  Maximize2,
  Minimize2,
  Palette,
  Smartphone,
} from 'lucide-react';
import {
  ControlState,
  DebugLogEntry,
  DebugSettings,
  LauncherConfig,
  StudioTab,
} from './types/launcher';
import { DEFAULT_CONFIG } from './data/presets';
import { LauncherPhone } from './components/LauncherPhone';
import { ThemePanel } from './components/ThemePanel';
import { DebugPanel } from './components/DebugPanel';
import { AndroidExportPanel } from './components/AndroidExportPanel';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { downloadAndroid16ProjectZip } from './utils/androidProjectGenerator';

const STORAGE_KEY = 'harmony-debug-launcher-config-v1';

function loadSavedConfig(): LauncherConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_CONFIG;
    const parsed = JSON.parse(raw) as Partial<LauncherConfig>;
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<StudioTab>('theme');
  const [mobileView, setMobileView] = useState<StudioTab>('launcher');
  const [fullscreen, setFullscreen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [config, setConfig] = useState<LauncherConfig>(loadSavedConfig);

  const [debug, setDebug] = useState<DebugSettings>({
    showHud: true,
    showLayoutBounds: false,
    showTouchCrosshair: false,
    showGridOverlay: false,
    simulateLowEnd: false,
  });

  const [control, setControl] = useState<ControlState>({
    wifi: true,
    bluetooth: true,
    cellular: true,
    airplane: false,
    flashlight: false,
    darkMode: true,
    autoRotate: true,
    location: true,
    brightness: 96,
    volume: 68,
    activeDevice: 'phone',
  });

  const [logs, setLogs] = useState<DebugLogEntry[]>([
    {
      id: 'init-1',
      time: new Date().toLocaleTimeString('id-ID', { hour12: false }),
      type: 'system',
      message: 'HarmonyOS Debug Launcher siap (target Android 16 / API 36)',
    },
  ]);

  // Real FPS and frame time telemetry
  const [fps, setFps] = useState(60);
  const [frameTimeMs, setFrameTimeMs] = useState(16.6);
  const [fpsHistory, setFpsHistory] = useState<number[]>(() => Array(24).fill(16.6));

  useEffect(() => {
    try {
      const toSave = { ...config, customWallpaperUrl: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let frameCount = 0;
    let accum = 0;

    const tick = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;
      frameCount += 1;
      accum += delta;

      if (accum >= 500) {
        const avgFrame = accum / frameCount;
        const measuredFps = Math.min(120, Math.max(1, Math.round(1000 / Math.max(1, avgFrame))));
        setFps(measuredFps);
        setFrameTimeMs(avgFrame);
        setFpsHistory((prev) => [...prev.slice(-23), avgFrame]);
        frameCount = 0;
        accum = 0;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  }, []);

  const addLog = useCallback(
    (type: DebugLogEntry['type'], message: string) => {
      const entry: DebugLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: new Date().toLocaleTimeString('id-ID', { hour12: false }),
        type,
        message,
      };
      setLogs((prev) => [entry, ...prev].slice(0, 80));
    },
    []
  );

  const handleConfigChange = useCallback(
    (patch: Partial<LauncherConfig>, label: string) => {
      setConfig((prev) => ({ ...prev, ...patch }));
      addLog('theme', label);
    },
    [addLog]
  );

  const handleDebugToggle = useCallback(
    (patch: Partial<DebugSettings>, label: string) => {
      setDebug((prev) => ({ ...prev, ...patch }));
      addLog('system', label);
    },
    [addLog]
  );

  const handleControlChange = useCallback(
    (patch: Partial<ControlState>, label: string) => {
      setControl((prev) => ({ ...prev, ...patch }));
      addLog('control', label);
    },
    [addLog]
  );

  const handleDownloadZip = useCallback(async () => {
    setDownloading(true);
    try {
      await downloadAndroid16ProjectZip(config, debug);
      addLog('system', 'Proyek Android 16 (.zip) berhasil diunduh');
      showToast('Proyek Android 16 (.zip) berhasil diunduh');
    } catch {
      showToast('Gagal membuat file ZIP proyek');
    } finally {
      setDownloading(false);
    }
  }, [config, debug, addLog, showToast]);

  const handleNavigateTab = useCallback((tab: StudioTab) => {
    setActiveTab(tab);
    setMobileView(tab);
    setFullscreen(false);
  }, []);

  if (fullscreen) {
    return (
      <div className="relative w-full h-[100dvh] bg-black overflow-hidden">
        <LauncherPhone
          config={config}
          debug={debug}
          control={control}
          onControlChange={handleControlChange}
          onConfigChange={handleConfigChange}
          onLog={addLog}
          onNavigateTab={handleNavigateTab}
          onDownloadZip={handleDownloadZip}
          fps={fps}
          frameTimeMs={frameTimeMs}
          fpsHistory={fpsHistory}
          fullscreen
        />
        <button
          onClick={() => setFullscreen(false)}
          className="fixed top-12 right-4 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-xs text-white backdrop-blur-md cursor-pointer"
        >
          <Minimize2 size={13} />
          <span>Keluar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#090c14] text-slate-100 flex flex-col">
      {/* Clean 3-Zone Top Bar Contract (Desktop & Mobile header) */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 border-b border-white/[0.07] bg-[#090c14]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => handleNavigateTab('theme')}
            className="text-base sm:text-lg font-bold tracking-tight font-display text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Harmony Launcher
          </button>

          {/* Zone 2: 4 Single-line Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {(
              [
                { id: 'theme', label: 'Tema & Ikon' },
                { id: 'debug', label: 'Debug' },
                { id: 'android', label: 'Android 16' },
                { id: 'launcher', label: 'Layar Penuh' },
              ] as const
            ).map((link) => {
              const isActive = link.id === activeTab;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    if (link.id === 'launcher') {
                      setFullscreen(true);
                    } else {
                      setActiveTab(link.id);
                    }
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-white border-sky-500'
                      : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              onClick={handleDownloadZip}
              disabled={downloading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download size={14} />
              <span>{downloading ? 'Menyiapkan...' : 'Unduh Proyek APK'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-24 md:pb-12">
        {/* Desktop 2-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Stage: Live Interactive HarmonyOS Phone */}
          <div
            className={`lg:col-span-5 lg:sticky lg:top-24 flex flex-col items-center ${
              mobileView === 'launcher' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <LauncherPhone
              config={config}
              debug={debug}
              control={control}
              onControlChange={handleControlChange}
              onConfigChange={handleConfigChange}
              onLog={addLog}
              onNavigateTab={handleNavigateTab}
              onDownloadZip={handleDownloadZip}
              fps={fps}
              frameTimeMs={frameTimeMs}
              fpsHistory={fpsHistory}
            />

            <div className="mt-4 w-full max-w-[388px] flex items-center justify-between gap-3 px-1">
              <button
                onClick={() => setFullscreen(true)}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <Maximize2 size={13} />
                <span>Coba layar penuh</span>
              </button>
              <PWAInstallButton compact />
            </div>
          </div>

          {/* Right Panel: Theme Studio / Debug Console / Android 16 Export */}
          <div
            className={`lg:col-span-7 ${
              mobileView !== 'launcher' ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="rounded-3xl border border-white/[0.08] bg-[#0e1320] p-6 sm:p-8">
              {/* Quiet Desktop Panel Header Meta */}
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                <span>HarmonyOS Style</span>
                <span aria-hidden="true">·</span>
                <span>Target Android 16 (API 36)</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{fps} FPS</span>
              </div>

              {activeTab === 'theme' ? (
                <ThemePanel config={config} onChange={handleConfigChange} />
              ) : activeTab === 'debug' ? (
                <DebugPanel
                  debug={debug}
                  config={config}
                  logs={logs}
                  fps={fps}
                  frameTimeMs={frameTimeMs}
                  onToggle={handleDebugToggle}
                  onClearLogs={() => setLogs([])}
                />
              ) : (
                <AndroidExportPanel
                  config={config}
                  debug={debug}
                  onDownloadZip={handleDownloadZip}
                  downloading={downloading}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Tab Bar (Thumb zone, compact <= 15% cap combined with header) */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-16 bg-[#090c14]/92 backdrop-blur-md border-t border-white/10 grid grid-cols-4 items-center px-2"
      >
        {(
          [
            { id: 'launcher', label: 'Launcher', icon: <Smartphone size={20} /> },
            { id: 'theme', label: 'Tema', icon: <Palette size={20} /> },
            { id: 'debug', label: 'Debug', icon: <Bug size={20} /> },
            { id: 'android', label: 'APK', icon: <Download size={20} /> },
          ] as const
        ).map((tab) => {
          const active = mobileView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setMobileView(tab.id);
                if (tab.id !== 'launcher') setActiveTab(tab.id);
              }}
              className={`min-h-[48px] flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors cursor-pointer ${
                active ? 'text-sky-400' : 'text-slate-400'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Offline Connectivity Notice */}
      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-5 left-4 z-50 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-lg">
          Mode Offline — Data lokal tetap tersedia.
        </div>
      )}

      {/* Subtle Action Toast */}
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 rounded-xl bg-slate-900 border border-sky-500/40 px-4 py-2.5 text-xs font-medium text-white shadow-2xl animate-fade-in">
          {toast}
        </div>
      )}
    </div>
  );
}
