import React from 'react';
import { DebugSettings, LauncherConfig } from '../types/launcher';

interface DebugOverlayProps {
  settings: DebugSettings;
  config: LauncherConfig;
  fps: number;
  frameTimeMs: number;
  history: number[];
  lastTouch: { x: number; y: number } | null;
}

export const DebugOverlay: React.FC<DebugOverlayProps> = ({
  settings,
  config,
  fps,
  frameTimeMs,
  history,
  lastTouch,
}) => {
  const maxVal = Math.max(24, ...history, 1);
  const points = history
    .map((val, i) => {
      const x = (i / Math.max(1, history.length - 1)) * 100;
      const y = 26 - Math.min(24, (val / maxVal) * 24);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <>
      {/* Optional Grid Overlay */}
      {settings.showGridOverlay && (
        <div
          className="pointer-events-none absolute inset-0 z-30 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(56,189,248,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.45) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
      )}

      {/* Optional Touch Crosshair */}
      {settings.showTouchCrosshair && lastTouch && (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          <div
            className="absolute inset-x-0 h-px bg-sky-400/75"
            style={{ top: lastTouch.y }}
          />
          <div
            className="absolute inset-y-0 w-px bg-sky-400/75"
            style={{ left: lastTouch.x }}
          />
          <div
            className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full border border-sky-300 bg-sky-400/25"
            style={{ left: lastTouch.x, top: lastTouch.y }}
          />
          <span
            className="absolute text-[9px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-slate-950/85 text-sky-300"
            style={{
              left: Math.min(lastTouch.x + 8, 250),
              top: Math.max(lastTouch.y - 20, 8),
            }}
          >
            {Math.round(lastTouch.x)},{Math.round(lastTouch.y)}
          </span>
        </div>
      )}

      {/* Compact Real-Time FPS & Render HUD */}
      {settings.showHud && (
        <div className="pointer-events-none absolute top-9 left-3 right-3 z-30 flex items-start justify-between gap-2">
          <div className="rounded-xl bg-slate-950/78 border border-sky-400/28 px-2.5 py-1.5 backdrop-blur-md text-[10px] font-mono tabular-nums text-slate-100 leading-tight shadow-lg">
            <div className="flex items-center gap-2 text-sky-300 font-semibold">
              <span>{fps} FPS</span>
              <span className="text-slate-500">·</span>
              <span>{frameTimeMs.toFixed(1)} ms</span>
            </div>
            <div className="text-slate-300/85 mt-0.5">
              {config.iconPack} · {config.gridColumns}x6 · blur {config.blurStrength}px
            </div>
            <div className="text-slate-400 mt-0.5">
              DPR {typeof window !== 'undefined' ? window.devicePixelRatio.toFixed(1) : '1.0'} · API 36 target
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/78 border border-white/12 px-2 py-1.5 backdrop-blur-md shadow-lg">
            <svg width="72" height="28" viewBox="0 0 100 28" className="overflow-visible">
              <line x1="0" y1="10" x2="100" y2="10" stroke="rgba(255,255,255,0.12)" strokeDasharray="2 2" />
              <polyline
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinejoin="round"
                points={points || '0,14 100,14'}
              />
            </svg>
          </div>
        </div>
      )}
    </>
  );
};
