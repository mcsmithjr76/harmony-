import React from 'react';
import {
  Bell,
  Bug,
  Calculator,
  Calendar,
  Camera,
  CloudSun,
  Compass,
  Download,
  Folder,
  Globe,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Music,
  Palette,
  Phone,
  Play,
  Settings,
  ShieldCheck,
  StickyNote,
  Clock,
} from 'lucide-react';
import { AppDefinition, IconPackId, IconShapeId } from '../types/launcher';
import { getIconBorderRadius } from '../data/presets';

interface HarmonyIconProps {
  app: AppDefinition;
  pack: IconPackId;
  shape: IconShapeId;
  size?: number;
  showBadge?: boolean;
  accentColor: string;
}

function renderSymbol(iconKey: string, size: number, color: string, strokeWidth: number) {
  const props = { size: Math.round(size * 0.52), color, strokeWidth };
  switch (iconKey) {
    case 'settings':
      return <Settings {...props} />;
    case 'themes':
      return <Palette {...props} />;
    case 'debug':
      return <Bug {...props} />;
    case 'camera':
      return <Camera {...props} />;
    case 'gallery':
      return <ImageIcon {...props} />;
    case 'weather':
      return <CloudSun {...props} />;
    case 'music':
      return <Music {...props} />;
    case 'notes':
      return <StickyNote {...props} />;
    case 'files':
      return <Folder {...props} />;
    case 'clock':
      return <Clock {...props} />;
    case 'calculator':
      return <Calculator {...props} />;
    case 'calendar':
      return <Calendar {...props} />;
    case 'mail':
      return <Mail {...props} />;
    case 'maps':
      return <MapPin {...props} />;
    case 'chat':
      return <MessageCircle {...props} />;
    case 'video':
      return <Play {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'security':
      return <ShieldCheck {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'messages':
      return <MessageSquare {...props} />;
    case 'browser':
      return <Globe {...props} />;
    case 'store':
      return <Download {...props} />;
    default:
      return <Bell {...props} />;
  }
}

export const HarmonyIcon: React.FC<HarmonyIconProps> = ({
  app,
  pack,
  shape,
  size = 54,
  showBadge = false,
  accentColor,
}) => {
  const radius = getIconBorderRadius(shape, size);
  const [from, to] = app.gradient;

  let backgroundStyle: React.CSSProperties = {};
  let symbolColor = '#FFFFFF';
  let strokeWidth = 2;
  let extraClass = '';

  if (pack === 'classic') {
    backgroundStyle = {
      background: `linear-gradient(145deg, ${from} 0%, ${to} 100%)`,
      boxShadow: '0 8px 18px -6px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.32)',
    };
    symbolColor = '#FFFFFF';
    strokeWidth = 2;
  } else if (pack === 'glass') {
    backgroundStyle = {
      background: `linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 100%)`,
      boxShadow: '0 8px 20px -8px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.52), inset 0 -1px 0 rgba(255,255,255,0.12)',
      border: '1px solid rgba(255,255,255,0.24)',
    };
    extraClass = 'harmony-glass';
    symbolColor = '#FFFFFF';
    strokeWidth = 1.9;
  } else if (pack === 'obsidian') {
    backgroundStyle = {
      background: `linear-gradient(160deg, #1f2937 0%, #0b0f17 100%)`,
      boxShadow: '0 8px 18px -6px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.14)',
      border: '1px solid rgba(148,163,184,0.18)',
    };
    symbolColor = from === '#1E293B' || from === '#0F172A' || from === '#334155' || from === '#475569'
      ? accentColor
      : from;
    strokeWidth = 2;
  } else {
    // ceramic
    backgroundStyle = {
      background: `linear-gradient(155deg, #f8fafc 0%, #e2e8f0 100%)`,
      boxShadow: '0 8px 16px -6px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.9)',
    };
    symbolColor = '#0f172a';
    strokeWidth = 1.9;
  }

  return (
    <div
      className="relative inline-flex items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      <div
        className={`w-full h-full flex items-center justify-center relative overflow-hidden transition-transform duration-150 ${extraClass}`}
        style={{
          ...backgroundStyle,
          borderRadius: `${radius}px`,
        }}
      >
        {/* Subtle optical sheen */}
        {pack === 'classic' && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 100%)',
            }}
          />
        )}
        {pack === 'glass' && (
          <div
            className="pointer-events-none absolute -bottom-3 -right-3 rounded-full opacity-55 blur-md"
            style={{
              width: size * 0.65,
              height: size * 0.65,
              backgroundColor: from,
            }}
          />
        )}
        <span className="relative z-10 flex items-center justify-center drop-shadow-sm">
          {renderSymbol(app.iconKey, size, symbolColor, strokeWidth)}
        </span>
      </div>

      {showBadge && app.badge && app.badge > 0 && (
        <span
          className="absolute -top-1 -right-1 z-20 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-semibold flex items-center justify-center shadow-md tabular-nums"
          aria-label={`${app.badge} notifikasi`}
        >
          {app.badge}
        </span>
      )}
    </div>
  );
};
