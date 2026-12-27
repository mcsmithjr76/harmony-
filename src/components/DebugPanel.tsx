import React from 'react';
import { Download, Trash2 } from 'lucide-react';
import { DebugLogEntry, DebugSettings, LauncherConfig } from '../types/launcher';

interface DebugPanelProps {
  debug: DebugSettings;
  config: LauncherConfig;
  logs: DebugLogEntry[];
  fps: number;
  frameTimeMs: number;
  onToggle: (patch: Partial<DebugSettings>, label: string) => void;
  onClearLogs: () => void;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({
  debug,
  config,
  logs,
  fps,
  frameTimeMs,
  onToggle,
  onClearLogs,
}) => {
  const exportReport = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      target: 'Android 16 (API 36)',
      metrics: {
        fps,
        frameTimeMs: Number(frameTimeMs.toFixed(2)),
        devicePixelRatio: window.devicePixelRatio,
        viewport: { width: window.innerWidth, height: window.innerHeight },
      },
      launcherConfig: { ...config, customWallpaperUrl: config.customWallpaperUrl ? '[data-url]' : null },
      debugSettings: debug,
      recentLogs: logs.slice(0, 50),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `harmony-debug-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggles: Array<{
    key: keyof DebugSettings;
    title: string;
    desc: string;
    value: boolean;
  }> = [
    {
      key: 'showHud',
      title: 'Overlay FPS & Frame Time',
      desc: 'Tampilkan grafik kecepatan frame real-time di atas layar launcher.',
      value: debug.showHud,
    },
    {
      key: 'showLayoutBounds',
      title: 'Batas Layout Komponen',
      desc: 'Sorot kerangka kotak dan tombol layaknya opsi pengembang Android.',
      value: debug.showLayoutBounds,
    },
    {
      key: 'showTouchCrosshair',
      title: 'Koordinat Sentuhan',
      desc: 'Tampilkan garis silang dan posisi X/Y setiap ketukan terakhir.',
      value: debug.showTouchCrosshair,
    },
    {
      key: 'showGridOverlay',
      title: 'Grid Presisi 24px',
      desc: 'Bantu perataan jarak kartu layanan, ikon HD, dan margin dock.',
      value: debug.showGridOverlay,
    },
    {
      key: 'simulateLowEnd',
      title: 'Mode Hemat GPU (Tanpa Blur)',
      desc: 'Uji tampilan launcher saat efek backdrop blur dimatikan.',
      value: debug.simulateLowEnd,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white font-display tracking-tight">
            Inspektor Debug HarmonyOS
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Pantau performa render browser, uji batas layout, dan catat interaksi launcher secara langsung.
          </p>
        </div>
        <button
          onClick={exportReport}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 text-xs text-slate-200 hover:bg-white/8 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download size={13} />
          <span>Ekspor JSON</span>
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-4 border-t border-white/8 pt-5">
        <div>
          <div className="text-xs text-slate-400">Frame Rate</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-sky-400 mt-1">
            {fps} <span className="text-xs text-slate-400 font-normal">FPS</span>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Waktu Frame</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-white mt-1">
            {frameTimeMs.toFixed(1)} <span className="text-xs text-slate-400 font-normal">ms</span>
          </div>
        </div>
        <div>
          <div className="text-xs text-slate-400">Skala Layar</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-white mt-1">
            {typeof window !== 'undefined' ? window.devicePixelRatio.toFixed(1) : '1.0'}
            <span className="text-xs text-slate-400 font-normal">x DPR</span>
          </div>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-2 border-t border-white/8 pt-5">
        <h3 className="text-sm font-semibold text-slate-200 mb-3">Opsi Pengembang</h3>
        {toggles.map((item) => (
          <button
            key={item.key}
            onClick={() =>
              onToggle({ [item.key]: !item.value }, `${item.title}: ${!item.value ? 'aktif' : 'nonaktif'}`)
            }
            className="w-full flex items-center justify-between gap-4 py-3 px-4 rounded-2xl border border-white/8 bg-white/[0.02] hover:bg-white/[0.05] text-left transition-colors cursor-pointer"
          >
            <div>
              <div className="text-sm font-medium text-white">{item.title}</div>
              <div className="text-xs text-slate-400 mt-0.5">{item.desc}</div>
            </div>
            <span
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                item.value ? 'bg-sky-600 justify-end' : 'bg-white/15 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </span>
          </button>
        ))}
      </div>

      {/* Event Logs */}
      <div className="space-y-3 border-t border-white/8 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">
            Log Peristiwa ({logs.length})
          </h3>
          <button
            onClick={onClearLogs}
            className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            <Trash2 size={12} />
            <span>Bersihkan</span>
          </button>
        </div>

        <div className="rounded-2xl border border-white/8 bg-[#070a11] max-h-60 overflow-y-auto thin-scroll divide-y divide-white/5 font-mono text-[11px]">
          {logs.length === 0 ? (
            <div className="p-4 text-slate-500 text-center">Belum ada peristiwa.</div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="px-3.5 py-2 flex items-start gap-3">
                <span className="text-slate-500 tabular-nums shrink-0">{entry.time}</span>
                <span className="text-sky-400 uppercase text-[10px] w-14 shrink-0">
                  {entry.type}
                </span>
                <span className="text-slate-200 break-words">{entry.message}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
