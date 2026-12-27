import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Smartphone } from 'lucide-react';
import { DebugSettings, LauncherConfig } from '../types/launcher';
import { generateThemeConfigKt } from '../utils/androidProjectGenerator';
import { PWAInstallButton } from './PWAInstallButton';

interface AndroidExportPanelProps {
  config: LauncherConfig;
  debug: DebugSettings;
  onDownloadZip: () => Promise<void>;
  downloading: boolean;
}

export const AndroidExportPanel: React.FC<AndroidExportPanelProps> = ({
  config,
  debug,
  onDownloadZip,
  downloading,
}) => {
  const [copied, setCopied] = useState(false);

  const themeKt = useMemo(() => generateThemeConfigKt(config, debug), [config, debug]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(themeKt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white font-display tracking-tight">
          Ekspor APK Android 16 (API 36)
        </h2>
        <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
          Peramban web tidak dapat mengompilasi file biner <span className="font-mono text-slate-200">.apk</span> yang siap di-install langsung tanpa compiler Android SDK/Gradle. Sebagai gantinya, Anda mendapatkan dua opsi nyata yang langsung berfungsi:
        </p>
      </div>

      {/* Two Honest, Real Paths */}
      <div className="grid grid-cols-1 gap-4">
        <div className="rounded-2xl border border-sky-500/35 bg-sky-500/[0.06] p-5 space-y-3">
          <div className="text-sm font-semibold text-white">
            01. Unduh Proyek APK Android 16 (.zip) + Auto-Build GitHub Actions
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Berisi proyek Android Kotlin + Jetpack Compose lengkap (<span className="font-mono">targetSdk = 36</span>) yang sudah memuat tema, warna aksen, bentuk ikon, dan mode debug pilihan Anda. Cukup unggah ke GitHub lalu jalankan workflow <span className="font-mono">Build Android 16 Debug APK</span> untuk menghasilkan file <span className="font-mono text-white">app-debug.apk</span> asli tanpa perlu menginstal Android Studio.
          </p>
          <button
            onClick={onDownloadZip}
            disabled={downloading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Download size={16} />
            <span>{downloading ? 'Menyiapkan proyek...' : 'Unduh Proyek APK (.zip)'}</span>
          </button>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Smartphone size={16} className="text-sky-400" />
            <span>02. Pasang Langsung ke Layar Utama HP (PWA)</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Ingin langsung mencoba tampilan launcher HarmonyOS ini secara layar penuh di HP Android 16 Anda sekarang juga? Pasang sebagai aplikasi web progresif (PWA) offline-ready.
          </p>
          <PWAInstallButton />
        </div>
      </div>

      {/* Live ThemeConfig.kt Preview */}
      <div className="border-t border-white/8 pt-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">
              Pratinjau <span className="font-mono text-sky-400">ThemeConfig.kt</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              File ini ikut diperbarui otomatis sesuai kustomisasi Anda saat ini.
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/12 text-xs text-slate-300 hover:bg-white/8 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
            <span>{copied ? 'Disalin' : 'Salin'}</span>
          </button>
        </div>

        <pre className="rounded-2xl bg-[#070a11] border border-white/8 p-4 text-[11px] font-mono text-slate-300 overflow-x-auto thin-scroll leading-relaxed">
          {themeKt}
        </pre>
      </div>
    </div>
  );
};
