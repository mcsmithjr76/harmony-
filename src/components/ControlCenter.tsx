import React from 'react';
import {
  Bluetooth,
  Flashlight,
  Headphones,
  Laptop,
  MapPin,
  Moon,
  Plane,
  Play,
  RotateCw,
  Signal,
  Smartphone,
  Sun,
  Tablet,
  Volume2,
  Watch,
  Wifi,
  X,
} from 'lucide-react';
import { ControlState } from '../types/launcher';
import { SUPER_DEVICES } from '../data/presets';

interface ControlCenterProps {
  open: boolean;
  onClose: () => void;
  state: ControlState;
  onChange: (patch: Partial<ControlState>, label: string) => void;
  accentColor: string;
  blurStrength: number;
}

export const ControlCenter: React.FC<ControlCenterProps> = ({
  open,
  onClose,
  state,
  onChange,
  accentColor,
  blurStrength,
}) => {
  if (!open) return null;

  const quickToggles: Array<{
    key: keyof ControlState;
    label: string;
    icon: React.ReactNode;
    active: boolean;
  }> = [
    { key: 'airplane', label: 'Terbang', icon: <Plane size={18} />, active: state.airplane },
    { key: 'flashlight', label: 'Senter', icon: <Flashlight size={18} />, active: state.flashlight },
    { key: 'darkMode', label: 'Gelap', icon: <Moon size={18} />, active: state.darkMode },
    { key: 'autoRotate', label: 'Rotasi', icon: <RotateCw size={18} />, active: state.autoRotate },
    { key: 'location', label: 'Lokasi', icon: <MapPin size={18} />, active: state.location },
  ];

  const getDeviceIcon = (id: string) => {
    switch (id) {
      case 'pad':
        return <Tablet size={16} />;
      case 'buds':
        return <Headphones size={16} />;
      case 'watch':
        return <Watch size={16} />;
      case 'laptop':
        return <Laptop size={16} />;
      default:
        return <Smartphone size={16} />;
    }
  };

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col p-4 animate-slide-down text-white"
      style={{
        backgroundColor: 'rgba(9, 13, 24, 0.72)',
        backdropFilter: `blur(${Math.max(18, blurStrength)}px) saturate(160%)`,
        WebkitBackdropFilter: `blur(${Math.max(18, blurStrength)}px) saturate(160%)`,
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-semibold tracking-tight font-display">Pusat Kontrol</span>
        <button
          onClick={onClose}
          className="min-w-[36px] min-h-[36px] rounded-full bg-white/12 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Tutup Pusat Kontrol"
        >
          <X size={16} />
        </button>
      </div>

      {/* Primary Connectivity & Media Row */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="rounded-3xl bg-white/10 p-3 flex flex-col gap-2.5 border border-white/10">
          <button
            onClick={() => onChange({ wifi: !state.wifi }, `Wi-Fi ${!state.wifi ? 'aktif' : 'nonaktif'}`)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0"
              style={{ backgroundColor: state.wifi ? accentColor : 'rgba(255,255,255,0.14)' }}
            >
              <Wifi size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">Wi-Fi</div>
              <div className="text-[10px] text-white/60 truncate">{state.wifi ? 'Harmony-5G' : 'Mati'}</div>
            </div>
          </button>

          <button
            onClick={() =>
              onChange({ bluetooth: !state.bluetooth }, `Bluetooth ${!state.bluetooth ? 'aktif' : 'nonaktif'}`)
            }
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0"
              style={{ backgroundColor: state.bluetooth ? accentColor : 'rgba(255,255,255,0.14)' }}
            >
              <Bluetooth size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">Bluetooth</div>
              <div className="text-[10px] text-white/60 truncate">{state.bluetooth ? 'FreeBuds Pro' : 'Mati'}</div>
            </div>
          </button>

          <button
            onClick={() =>
              onChange({ cellular: !state.cellular }, `Data Seluler ${!state.cellular ? 'aktif' : 'nonaktif'}`)
            }
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span
              className="w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0"
              style={{ backgroundColor: state.cellular ? accentColor : 'rgba(255,255,255,0.14)' }}
            >
              <Signal size={16} />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-medium truncate">Data 5G</div>
              <div className="text-[10px] text-white/60 truncate">{state.cellular ? 'Terhubung' : 'Mati'}</div>
            </div>
          </button>
        </div>

        {/* Audio Card */}
        <div className="rounded-3xl bg-white/10 p-3.5 border border-white/10 flex flex-col justify-between">
          <div>
            <div className="text-[11px] text-white/60">Sedang Diputar</div>
            <div className="text-sm font-semibold mt-0.5 truncate">Midnight Silk</div>
            <div className="text-[11px] text-white/60 truncate">Audio Hi-Res · FLAC</div>
          </div>
          <div className="flex items-center justify-between pt-3">
            <span className="text-[10px] text-white/55 font-mono tabular-nums">01:42</span>
            <button
              onClick={() => onChange({}, 'Toggle pemutar media')}
              className="w-9 h-9 rounded-full bg-white text-slate-900 flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
              aria-label="Putar media"
            >
              <Play size={14} className="ml-0.5" fill="currentColor" />
            </button>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="rounded-3xl bg-white/10 border border-white/10 p-3.5 space-y-3 mb-3">
        <label className="flex items-center gap-3 text-xs">
          <Sun size={15} className="text-white/80 shrink-0" />
          <input
            type="range"
            min={25}
            max={100}
            value={state.brightness}
            onChange={(e) => onChange({ brightness: Number(e.target.value) }, `Kecerahan ${e.target.value}%`)}
            className="w-full accent-sky-400 cursor-pointer"
            aria-label="Kecerahan layar"
          />
          <span className="w-8 text-right font-mono tabular-nums text-[10px] text-white/75">{state.brightness}%</span>
        </label>
        <label className="flex items-center gap-3 text-xs">
          <Volume2 size={15} className="text-white/80 shrink-0" />
          <input
            type="range"
            min={0}
            max={100}
            value={state.volume}
            onChange={(e) => onChange({ volume: Number(e.target.value) }, `Volume ${e.target.value}%`)}
            className="w-full accent-sky-400 cursor-pointer"
            aria-label="Volume media"
          />
          <span className="w-8 text-right font-mono tabular-nums text-[10px] text-white/75">{state.volume}%</span>
        </label>
      </div>

      {/* Quick Toggle Grid */}
      <div className="grid grid-cols-5 gap-2 mb-3">
        {quickToggles.map((item) => (
          <button
            key={item.key}
            onClick={() => onChange({ [item.key]: !item.active } as Partial<ControlState>, `${item.label} ${!item.active ? 'aktif' : 'nonaktif'}`)}
            className="flex flex-col items-center gap-1.5 cursor-pointer"
          >
            <span
              className="w-11 h-11 rounded-2xl flex items-center justify-center transition-colors border border-white/10"
              style={{ backgroundColor: item.active ? accentColor : 'rgba(255,255,255,0.1)' }}
            >
              {item.icon}
            </span>
            <span className="text-[10px] text-white/80 truncate w-full text-center">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Super Device Panel */}
      <div className="rounded-3xl bg-white/10 border border-white/10 p-3.5 mt-auto">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-xs font-semibold">Perangkat Super</span>
          <span className="text-[10px] text-white/60">Kolaborasi lintas layar</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SUPER_DEVICES.map((dev) => {
            const isSelected = state.activeDevice === dev.id;
            return (
              <button
                key={dev.id}
                onClick={() => onChange({ activeDevice: dev.id }, `Koneksi Super Device: ${dev.label}`)}
                className={`flex items-center gap-2.5 p-2.5 rounded-2xl border transition-colors text-left cursor-pointer ${
                  isSelected
                    ? 'border-white/35 bg-white/18'
                    : 'border-white/8 bg-white/5 hover:bg-white/10'
                }`}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{ backgroundColor: isSelected ? accentColor : 'rgba(255,255,255,0.12)' }}
                >
                  {getDeviceIcon(dev.id)}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium truncate">{dev.label}</div>
                  <div className="text-[10px] text-white/60 truncate">{dev.spec}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Swipe Handle */}
      <button
        onClick={onClose}
        className="w-full pt-4 pb-1 flex justify-center cursor-pointer"
        aria-label="Kembali ke layar utama"
      >
        <span className="w-28 h-1 rounded-full bg-white/45" />
      </button>
    </div>
  );
};
