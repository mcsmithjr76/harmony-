import React, { useRef } from 'react';
import { Check, RotateCcw, Upload } from 'lucide-react';
import { IconShapeId, LauncherConfig } from '../types/launcher';
import { ACCENT_PRESETS, DEFAULT_CONFIG, ICON_PACKS, WALLPAPER_PRESETS } from '../data/presets';

interface ThemePanelProps {
  config: LauncherConfig;
  onChange: (patch: Partial<LauncherConfig>, label: string) => void;
}

const SHAPE_OPTIONS: Array<{ id: IconShapeId; label: string }> = [
  { id: 'squircle', label: 'Squircle' },
  { id: 'rounded', label: 'Rounded' },
  { id: 'circle', label: 'Bulat' },
  { id: 'sharp', label: 'Tegas' },
];

export const ThemePanel: React.FC<ThemePanelProps> = ({ config, onChange }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUploadWallpaper = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(
          { customWallpaperUrl: reader.result },
          `Wallpaper kustom dimuat (${file.name})`
        );
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white font-display tracking-tight">
            Kustomisasi Tema & Ikon HD
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Semua perubahan langsung diterapkan ke pratinjau launcher dan ikut tersimpan di proyek Android 16.
          </p>
        </div>
        <button
          onClick={() => onChange(DEFAULT_CONFIG, 'Tema dikembalikan ke bawaan')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 text-xs text-slate-300 hover:bg-white/8 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw size={13} />
          <span>Reset</span>
        </button>
      </div>

      {/* Wallpaper Picker */}
      <section className="space-y-3 border-t border-white/8 pt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-200">Wallpaper HD</h3>
          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
          >
            <Upload size={13} />
            <span>Unggah foto sendiri</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleUploadWallpaper}
            className="hidden"
          />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {WALLPAPER_PRESETS.map((wp) => {
            const active = config.wallpaperId === wp.id && !config.customWallpaperUrl;
            return (
              <button
                key={wp.id}
                onClick={() =>
                  onChange(
                    {
                      wallpaperId: wp.id,
                      customWallpaperUrl: null,
                      accentColor: wp.accentDefault,
                    },
                    `Wallpaper: ${wp.name}`
                  )
                }
                className={`group relative rounded-2xl overflow-hidden border text-left transition-colors cursor-pointer ${
                  active ? 'border-sky-400' : 'border-white/10 hover:border-white/25'
                }`}
              >
                <div className="aspect-[9/14] w-full overflow-hidden bg-slate-900">
                  <img
                    src={wp.url}
                    alt={wp.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                  <div className="text-xs font-medium text-white truncate">{wp.name}</div>
                </div>
                {active && (
                  <span className="absolute top-2 right-2 w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center shadow">
                    <Check size={13} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* HD Icon Pack */}
      <section className="space-y-3 border-t border-white/8 pt-5">
        <h3 className="text-sm font-semibold text-slate-200">Paket Ikon HD</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ICON_PACKS.map((pack) => {
            const active = config.iconPack === pack.id;
            return (
              <button
                key={pack.id}
                onClick={() => onChange({ iconPack: pack.id }, `Paket ikon: ${pack.name}`)}
                className={`rounded-2xl p-4 border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-400/70 bg-sky-500/10'
                    : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{pack.name}</span>
                  {active && <Check size={15} className="text-sky-400 shrink-0" />}
                </div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {pack.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Shape & Accent */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-white/8 pt-5">
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-200">Bentuk Ikon</h3>
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/8">
            {SHAPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => onChange({ iconShape: opt.id }, `Bentuk ikon: ${opt.label}`)}
                className={`py-2 px-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  config.iconShape === opt.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-200">Warna Aksen</h3>
          <div className="flex items-center flex-wrap gap-2.5">
            {ACCENT_PRESETS.map((accent) => {
              const active = config.accentColor.toLowerCase() === accent.hex.toLowerCase();
              return (
                <button
                  key={accent.id}
                  onClick={() =>
                    onChange({ accentColor: accent.hex }, `Warna aksen: ${accent.name}`)
                  }
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    active ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0d121d] scale-105' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: accent.hex }}
                  title={accent.name}
                  aria-label={accent.name}
                >
                  {active && <Check size={14} className="text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Layout Sliders */}
      <section className="space-y-4 border-t border-white/8 pt-5">
        <h3 className="text-sm font-semibold text-slate-200">Tata Letak & Efek Kaca</h3>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300">Ukuran Ikon</span>
            <span className="font-mono tabular-nums text-slate-400">
              {Math.round(config.iconScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.85}
            max={1.15}
            step={0.01}
            value={config.iconScale}
            onChange={(e) =>
              onChange({ iconScale: Number(e.target.value) }, `Ukuran ikon ${Math.round(Number(e.target.value) * 100)}%`)
            }
            className="w-full accent-sky-500 cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs">
            <span className="text-slate-300">Intensitas Blur Kaca</span>
            <span className="font-mono tabular-nums text-slate-400">{config.blurStrength}px</span>
          </div>
          <input
            type="range"
            min={0}
            max={32}
            step={2}
            value={config.blurStrength}
            onChange={(e) =>
              onChange({ blurStrength: Number(e.target.value) }, `Blur kaca ${e.target.value}px`)
            }
            className="w-full accent-sky-500 cursor-pointer"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            onClick={() =>
              onChange(
                { gridColumns: config.gridColumns === 4 ? 5 : 4 },
                `Kolom grid: ${config.gridColumns === 4 ? 5 : 4}`
              )
            }
            className="py-2.5 px-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-slate-200 cursor-pointer"
          >
            Grid {config.gridColumns} kolom
          </button>

          <button
            onClick={() =>
              onChange({ showLabels: !config.showLabels }, `Label ikon: ${!config.showLabels ? 'tampil' : 'sembunyi'}`)
            }
            className={`py-2.5 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
              config.showLabels
                ? 'border-sky-500/50 bg-sky-500/12 text-sky-200'
                : 'border-white/10 bg-white/[0.03] text-slate-400'
            }`}
          >
            Label {config.showLabels ? 'Aktif' : 'Mati'}
          </button>

          <button
            onClick={() =>
              onChange({ showBadges: !config.showBadges }, `Lencana notif: ${!config.showBadges ? 'tampil' : 'sembunyi'}`)
            }
            className={`py-2.5 px-3 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
              config.showBadges
                ? 'border-sky-500/50 bg-sky-500/12 text-sky-200'
                : 'border-white/10 bg-white/[0.03] text-slate-400'
            }`}
          >
            Notifikasi {config.showBadges ? 'Aktif' : 'Mati'}
          </button>

          <button
            onClick={() =>
              onChange({ darkGlass: !config.darkGlass }, `Mode kartu: ${!config.darkGlass ? 'Gelap' : 'Terang'}`)
            }
            className="py-2.5 px-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-slate-200 cursor-pointer"
          >
            Kartu {config.darkGlass ? 'Gelap' : 'Terang'}
          </button>
        </div>
      </section>
    </div>
  );
};
