import React, { useId, useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'motion/react';
import { EchoTemplate } from '../types';
import { cn } from '../lib/utils';
import { getElementVisualMeta } from '../lib/gachaUi';
import {
  ECHO_RARITY_MATERIALS,
  EchoMotifKind,
  EchoRarity,
  getEchoThematicVisual
} from '../lib/echoVisuals';

interface EchoBackdropMotifProps {
  motif: EchoMotifKind;
  accentColor: string;
  secondaryColor: string;
  className?: string;
}

export const EchoBackdropMotifSvg: React.FC<EchoBackdropMotifProps> = ({
  motif,
  accentColor,
  secondaryColor,
  className
}) => {
  return (
    <svg
      viewBox="0 0 960 540"
      fill="none"
      aria-hidden="true"
      className={cn('pointer-events-none select-none', className)}
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Subtle architectural frame geometry shared across stages */}
      <circle cx="520" cy="270" r="218" stroke={accentColor} strokeOpacity="0.16" strokeWidth="1" strokeDasharray="4 8" />
      <circle cx="520" cy="270" r="172" stroke={secondaryColor} strokeOpacity="0.14" strokeWidth="0.9" />
      <path d="M40 72H250M40 468H220M740 72H920M760 468H920" stroke={accentColor} strokeOpacity="0.16" strokeWidth="1" />

      {motif === 'symphony' && (
        <g stroke={accentColor} strokeOpacity="0.28">
          <path d="M-20 190C180 120 340 245 540 175C720 112 840 198 980 148" strokeWidth="1.2" />
          <path d="M-20 206C180 136 340 261 540 191C720 128 840 214 980 164" strokeWidth="1" />
          <path d="M-20 222C180 152 340 277 540 207C720 144 840 230 980 180" strokeWidth="1" />
          <path d="M-20 238C180 168 340 293 540 223C720 160 840 246 980 196" strokeWidth="0.9" />
          <path d="M170 155v64m0-64l34-10v56" stroke={secondaryColor} strokeWidth="1.8" strokeOpacity="0.34" />
          <ellipse cx="163" cy="221" rx="8" ry="5.5" fill={accentColor} fillOpacity="0.28" stroke="none" />
          <ellipse cx="197" cy="211" rx="8" ry="5.5" fill={accentColor} fillOpacity="0.28" stroke="none" />
          <path d="M770 305c0-38 30-68 68-68M792 325c0-26 21-47 47-47" stroke={secondaryColor} strokeWidth="1.4" strokeOpacity="0.32" />
        </g>
      )}

      {motif === 'cathedral' && (
        <g stroke={accentColor} strokeOpacity="0.25">
          <path d="M120 510V215c0-66 48-115 96-142c48 27 96 76 96 142v295" strokeWidth="1.2" />
          <path d="M150 510V228c0-48 34-84 66-104c32 20 66 56 66 104v282" strokeWidth="0.9" strokeOpacity="0.2" />
          <path d="M752 510V240c0-52 38-92 76-114c38 22 76 62 76 114v270" strokeWidth="1.1" />
          <polygon points="216,138 232,162 216,186 200,162" stroke={secondaryColor} strokeWidth="1.3" strokeOpacity="0.38" />
          <polygon points="828,162 842,182 828,202 814,182" stroke={accentColor} strokeWidth="1.3" strokeOpacity="0.35" />
        </g>
      )}

      {motif === 'mirror' && (
        <g stroke={accentColor} strokeOpacity="0.28">
          <polygon points="150,120 265,165 215,345 105,285" strokeWidth="1.2" />
          <polygon points="195,148 288,210 238,370 155,310" stroke={secondaryColor} strokeWidth="1" strokeOpacity="0.22" />
          <polygon points="735,95 855,152 818,318 708,244" strokeWidth="1.2" />
          <path d="M84 390L315 118M688 422L892 162" stroke={secondaryColor} strokeWidth="0.9" strokeOpacity="0.22" />
          <path d="M210 105l4 14l14 4l-14 4l-4 14l-4-14l-14-4l14-4z" fill={accentColor} fillOpacity="0.34" stroke="none" />
          <path d="M792 342l3 10l10 3l-10 3l-3 10l-3-10l-10-3l10-3z" fill={secondaryColor} fillOpacity="0.32" stroke="none" />
        </g>
      )}

      {motif === 'ocean_flora' && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <path d="M-20 398c120-34 220 28 340-6c120-34 220 28 340-6c120-34 220 28 320-6" strokeWidth="1.2" />
          <path d="M-20 426c120-28 220 24 340-4c120-28 220 24 340-4c120-28 220 24 320-4" stroke={secondaryColor} strokeWidth="1" strokeOpacity="0.22" />
          <path d="M180 180c24-30 68-22 68 14c-36 12-56 0-68-14z" stroke={accentColor} strokeWidth="1.2" />
          <path d="M214 145c-10 28-6 52 10 68" stroke={secondaryColor} strokeWidth="1" />
          <path d="M775 152c22-28 64-20 64 12c-34 11-52 0-64-12z" stroke={secondaryColor} strokeWidth="1.2" />
          <circle cx="808" cy="238" r="34" strokeWidth="0.9" strokeDasharray="3 5" />
        </g>
      )}

      {motif === 'rain' && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <path d="M140 85l-38 110M195 110l-42 122M245 75l-32 94M760 95l-40 116M815 125l-44 128M865 90l-30 88" strokeWidth="1.1" />
          <ellipse cx="205" cy="405" rx="76" ry="18" stroke={secondaryColor} strokeWidth="1.1" />
          <ellipse cx="205" cy="405" rx="42" ry="9" strokeWidth="0.9" />
          <ellipse cx="795" cy="390" rx="64" ry="15" stroke={secondaryColor} strokeWidth="1.1" />
        </g>
      )}

      {(motif === 'ember_rose' || motif === 'forge') && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <path d="M195 255c0-46 38-82 78-82c-10 40-36 68-78 82z" strokeWidth="1.2" />
          <path d="M195 255c-38-18-56-56-44-92c34 16 48 48 44 92z" stroke={secondaryColor} strokeWidth="1.1" />
          <path d="M780 190l34 62l-34 62l-34-62z" strokeWidth="1.2" />
          <circle cx="780" cy="252" r="56" stroke={secondaryColor} strokeWidth="0.9" strokeDasharray="4 6" />
        </g>
      )}

      {(motif === 'duel' || motif === 'compass' || motif === 'thread') && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <circle cx="205" cy="265" r="78" strokeWidth="1.1" />
          <circle cx="205" cy="265" r="52" stroke={secondaryColor} strokeWidth="0.9" strokeDasharray="3 5" />
          <path d="M205 165v200M105 265h200" strokeWidth="0.9" />
          <polygon points="805,155 820,245 805,335 790,245" stroke={secondaryColor} strokeWidth="1.2" />
        </g>
      )}

      {(motif === 'protocol' || motif === 'signal') && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <path d="M60 155h125l32 32h78M60 365h95l34-34h88" strokeWidth="1.2" />
          <path d="M900 175H785l-32 32h-56M900 355H795l-36-36h-62" stroke={secondaryColor} strokeWidth="1.2" />
          <circle cx="295" cy="187" r="4" fill={accentColor} fillOpacity="0.4" stroke="none" />
          <circle cx="277" cy="331" r="4" fill={secondaryColor} fillOpacity="0.4" stroke="none" />
          <circle cx="697" cy="207" r="4" fill={accentColor} fillOpacity="0.4" stroke="none" />
          <circle cx="697" cy="319" r="4" fill={secondaryColor} fillOpacity="0.4" stroke="none" />
        </g>
      )}

      {(motif === 'ink' || motif === 'trail') && (
        <g stroke={accentColor} strokeOpacity="0.26">
          <path d="M120 150c65 10 110 52 145 110c-42-18-88-20-132-8" strokeWidth="1.3" />
          <circle cx="192" cy="340" r="46" stroke={secondaryColor} strokeWidth="1.2" />
          <rect x="174" y="322" width="36" height="36" rx="4" strokeWidth="1" />
          <path d="M750 185l42-38l42 38M750 235l42-38l42 38" stroke={secondaryColor} strokeWidth="1.3" />
        </g>
      )}
    </svg>
  );
};

interface CardCornerOrnamentsProps {
  rarity: EchoRarity;
  color: string;
  opacity: number;
  motif?: EchoMotifKind;
  compact?: boolean;
}

const CardCornerOrnaments: React.FC<CardCornerOrnamentsProps> = ({
  rarity,
  color,
  opacity,
  motif = 'cathedral',
  compact = false
}) => {
  const inset = compact ? 5 : 8;
  const cornerLen = compact ? 14 : 22;

  return (
    <svg
      viewBox="0 0 300 400"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      style={{ opacity }}
      preserveAspectRatio="none"
    >
      {/* Inner hairline rectangle */}
      <rect
        x={inset}
        y={inset}
        width={300 - inset * 2}
        height={400 - inset * 2}
        rx={compact ? 8 : 10}
        stroke={color}
        strokeOpacity={rarity === 'S' ? 0.38 : rarity === 'A' ? 0.28 : 0.16}
        strokeWidth="1"
      />

      {/* Top-Left / Top-Right / Bottom-Left / Bottom-Right precision corner ticks */}
      <path
        d={`M${inset + 4} ${inset + cornerLen}V${inset + 4}H${inset + cornerLen}`}
        stroke={color}
        strokeWidth={rarity === 'S' ? 1.8 : 1.3}
      />
      <path
        d={`M${300 - inset - cornerLen} ${inset + 4}H${300 - inset - 4}V${inset + cornerLen}`}
        stroke={color}
        strokeWidth={rarity === 'S' ? 1.8 : 1.3}
      />
      <path
        d={`M${inset + 4} ${400 - inset - cornerLen}V${400 - inset - 4}H${inset + cornerLen}`}
        stroke={color}
        strokeWidth={rarity === 'S' ? 1.8 : 1.3}
      />
      <path
        d={`M${300 - inset - cornerLen} ${400 - inset - 4}H${300 - inset - 4}V${400 - inset - cornerLen}`}
        stroke={color}
        strokeWidth={rarity === 'S' ? 1.8 : 1.3}
      />

      {/* A-rank crystalline corner facets */}
      {rarity === 'A' && !compact && (
        <g stroke={color} strokeOpacity="0.45" strokeWidth="1">
          <polygon points="18,18 28,18 18,28" fill={color} fillOpacity="0.16" />
          <polygon points="282,18 272,18 282,28" fill={color} fillOpacity="0.16" />
          <polygon points="18,382 28,382 18,372" fill={color} fillOpacity="0.16" />
          <polygon points="282,382 272,382 282,372" fill={color} fillOpacity="0.16" />
        </g>
      )}

      {/* S-rank intricate gold filigree crests at corners & top/bottom midpoints */}
      {rarity === 'S' && (
        <g stroke={color} strokeWidth="1.2">
          {!compact && (
            <>
              <circle cx={inset + 14} cy={inset + 14} r="3.5" fill={color} fillOpacity="0.28" />
              <circle cx={300 - inset - 14} cy={inset + 14} r="3.5" fill={color} fillOpacity="0.28" />
              <circle cx={inset + 14} cy={400 - inset - 14} r="3.5" fill={color} fillOpacity="0.28" />
              <circle cx={300 - inset - 14} cy={400 - inset - 14} r="3.5" fill={color} fillOpacity="0.28" />
            </>
          )}
          <polygon
            points={`150,${inset - 1} 156,${inset + 5} 150,${inset + 11} 144,${inset + 5}`}
            fill={color}
            fillOpacity="0.55"
          />
          <polygon
            points={`150,${400 - inset - 11} 156,${400 - inset - 5} 150,${400 - inset + 1} 144,${400 - inset - 5}`}
            fill={color}
            fillOpacity="0.55"
          />
        </g>
      )}

      {/* Per-Echo thematic engraved frame accents (non-intrusive border motifs) */}
      {!compact && (
        <g stroke={color} strokeOpacity="0.5" strokeWidth="1.15">
          {motif === 'symphony' && (
            <>
              <path d="M112 12h76M118 388h64" strokeDasharray="16 6" />
              <circle cx="150" cy="12" r="2.6" fill={color} fillOpacity="0.65" />
            </>
          )}
          {motif === 'cathedral' && (
            <>
              <path d="M132 14l18-7 18 7M132 386l18 7 18-7" />
              <path d="M12 175v50M288 175v50" strokeOpacity="0.32" />
            </>
          )}
          {motif === 'mirror' && (
            <>
              <path d="M122 10l12 6-12 6M178 10l-12 6 12 6" />
              <polygon points="15,200 20,194 25,200 20,206" fill={color} fillOpacity="0.35" />
              <polygon points="275,200 280,194 285,200 280,206" fill={color} fillOpacity="0.35" />
            </>
          )}
          {(motif === 'ocean_flora' || motif === 'rain') && (
            <path d="M124 13q13-6 26 0t26 0M124 387q13 6 26 0t26 0" />
          )}
          {(motif === 'compass' || motif === 'duel' || motif === 'thread') && (
            <path d="M138 11h24M150 6v10M138 389h24M150 384v10" />
          )}
          {(motif === 'ember_rose' || motif === 'forge') && (
            <path d="M140 14c5-7 15-7 20 0M140 386c5 7 15 7 20 0" />
          )}
          {(motif === 'protocol' || motif === 'signal') && (
            <path d="M116 11h20l6 4h16l6-4h20M116 389h20l6-4h16l6 4h20" />
          )}
          {(motif === 'ink' || motif === 'trail') && (
            <>
              <circle cx="150" cy="14" r="4.5" strokeOpacity="0.6" />
              <circle cx="150" cy="386" r="4.5" strokeOpacity="0.6" />
            </>
          )}
        </g>
      )}
    </svg>
  );
};

interface EchoCollectorCardProps {
  template: EchoTemplate;
  size?: 'sm' | 'md' | 'lg';
  showMiniTitle?: boolean;
  className?: string;
}

export const EchoCollectorCard: React.FC<EchoCollectorCardProps> = ({
  template,
  size = 'lg',
  showMiniTitle = false,
  className
}) => {
  const [imgError, setImgError] = useState(false);
  const grainFilterId = useId();
  const material = ECHO_RARITY_MATERIALS[template.rarity];
  const thematic = getEchoThematicVisual(template.id);
  const isCompact = size === 'sm';

  return (
    <div
      className={cn(
        'relative aspect-[3/4] overflow-hidden border bg-[#14101C] select-none',
        isCompact ? 'rounded-lg shadow-[0_10px_24px_rgba(0,0,0,0.58)]' : 'rounded-xl shadow-[0_22px_50px_rgba(0,0,0,0.72)]',
        material.frameBorderClass,
        className
      )}
    >
      {/* Pure 3:4 original artwork layer (strictly uncropped & undistorted) */}
      {!imgError ? (
        <img
          src={template.image}
          alt={template.name}
          onError={() => setImgError(true)}
          className="relative z-0 h-full w-full bg-[#14101C] object-contain"
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="relative z-0 flex h-full w-full flex-col items-center justify-center gap-2 bg-[#211B2B] p-4 text-center">
          <div className="h-12 w-12 rounded-full border border-[#D6B878]/35 bg-[#30263C]/80" />
          <span className="text-xs font-bold text-[#F1EDF4]">{template.name}</span>
        </div>
      )}

      {/* Subtle rarity materiality finish without tinting the illustration */}
      <div className={cn('pointer-events-none absolute inset-0 z-10 bg-gradient-to-b', material.surfaceTintClass)} />

      {/* B-rank aged parchment paper grain SVG filter */}
      {material.hasPaperGrain && (
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-[0.075] mix-blend-overlay"
        >
          <filter id={grainFilterId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
        </svg>
      )}

      {/* A-rank crystalline bevel edge + S-rank metallic filigree sweep */}
      {material.hasSheen && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <div
            className={cn(
              'anim-echo-sheen absolute -inset-y-6 w-1/3 bg-gradient-to-r from-transparent to-transparent',
              template.rarity === 'S' ? 'via-[#D6B878]/25' : 'via-[#F1EDF4]/16'
            )}
          />
        </div>
      )}

      {/* Precision inner bezel & rarity ornaments */}
      <CardCornerOrnaments
        rarity={template.rarity}
        color={material.ornamentColor}
        opacity={material.cornerOpacity}
        motif={thematic.motif}
        compact={isCompact}
      />

      {/* S/A subtle embossed perimeter inset highlight */}
      <div
        className={cn(
          'pointer-events-none absolute inset-[2px] z-20 rounded-[inherit] border',
          material.innerRingClass
        )}
      />

      {/* Optional compact caption for 4-card Standard gallery */}
      {showMiniTitle && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-[#17141F]/95 via-[#17141F]/65 to-transparent px-2 pb-1.5 pt-6">
          <span className="block truncate text-[10px] font-bold text-[#F1EDF4] drop-shadow">
            {template.name}
          </span>
          <span
            className="block truncate text-[8.5px] font-semibold uppercase tracking-wider"
            style={{ color: thematic.accentHex }}
          >
            {template.elementalResonance ? template.elementalResonance.element : 'Echo'}
          </span>
        </div>
      )}
    </div>
  );
};

interface EchoBannerShowcaseProps {
  isStandardBanner: boolean;
  isDesktop: boolean;
  template: EchoTemplate | null;
  standardPoolTemplates: EchoTemplate[];
}

const AMBIENT_MOTES = [
  { left: '16%', top: '24%', size: 4, delay: '0s', duration: '6.8s' },
  { left: '28%', top: '62%', size: 3, delay: '1.1s', duration: '7.4s' },
  { left: '38%', top: '18%', size: 5, delay: '2.3s', duration: '8.1s' },
  { left: '72%', top: '22%', size: 4, delay: '0.7s', duration: '6.5s' },
  { left: '84%', top: '54%', size: 5, delay: '1.9s', duration: '7.2s' },
  { left: '78%', top: '76%', size: 3, delay: '2.9s', duration: '6.4s' },
  { left: '12%', top: '44%', size: 3, delay: '1.6s', duration: '7.8s' }
] as const;

export const EchoBannerShowcase: React.FC<EchoBannerShowcaseProps> = ({
  isStandardBanner,
  isDesktop,
  template,
  standardPoolTemplates
}) => {
  const elementMeta = getElementVisualMeta(template?.elementalResonance?.element);
  const thematic = getEchoThematicVisual(template?.id);

  if (isStandardBanner) {
    return (
      <div
        className={cn(
          'relative w-full aspect-[16/10] sm:aspect-video overflow-hidden border border-white/[0.07] bg-[#14101C]',
          isDesktop
            ? 'rounded-2xl shadow-[0_18px_46px_rgba(0,0,0,0.56)]'
            : 'rounded-xl shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
        )}
      >
        {/* Blurred atmospheric composite backdrop */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {standardPoolTemplates[0] && (
            <img
              src={standardPoolTemplates[0].image}
              alt=""
              aria-hidden="true"
              className="h-full w-full scale-125 object-cover opacity-20 blur-2xl brightness-50"
              referrerPolicy="no-referrer"
            />
          )}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(167,123,190,0.16),rgba(23,20,31,0.78)_68%,#14101C_100%)]" />
        </div>

        <EchoBackdropMotifSvg
          motif="protocol"
          accentColor="#D6B878"
          secondaryColor="#A77BBE"
          className="absolute inset-0 h-full w-full opacity-55"
        />

        {/* Ambient floating particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {AMBIENT_MOTES.map((mote, index) => (
            <span
              key={index}
              className="anim-echo-mote absolute rounded-full"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                backgroundColor: index % 2 === 0 ? 'rgba(214,184,120,0.42)' : 'rgba(167,123,190,0.4)',
                animationDelay: mote.delay,
                animationDuration: mote.duration
              }}
            />
          ))}
        </div>

        {/* 4x1 row of true 3:4 collector cards without any distortion or portrait cropping */}
        <div className="relative z-10 flex h-full w-full items-center justify-center px-3 pb-7 pt-3 sm:px-6 sm:pb-12 sm:pt-4">
          <div className="grid w-full max-w-[650px] grid-cols-4 items-center gap-2 sm:gap-3.5">
            {standardPoolTemplates.slice(0, 4).map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: idx * 0.05 }}
                className={cn(
                  'transition-transform duration-300',
                  idx % 2 === 0 ? 'md:-translate-y-1' : 'md:translate-y-1.5'
                )}
              >
                <EchoCollectorCard template={item} size="sm" showMiniTitle className="w-full" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#17141F]/95 via-[#17141F]/50 to-transparent" />
        {isDesktop && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-5 pb-4 pt-8">
            <div>
              <div className="text-xs font-semibold text-[#A9A1B2]">Стандартный пул Отголосков</div>
              <div className="text-xl font-extrabold tracking-tight text-[#F1EDF4]">Отголоски Прошлого</div>
            </div>
            <div className="flex items-center gap-0.5 text-[#D6B878]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative w-full aspect-[16/10] sm:aspect-video overflow-hidden border border-white/[0.07] bg-[#14101C]',
        isDesktop
          ? 'rounded-2xl shadow-[0_18px_46px_rgba(0,0,0,0.56)]'
          : 'rounded-xl shadow-[0_10px_28px_rgba(0,0,0,0.45)]'
      )}
    >
      {/* Layer 1: Scaled blurred & darkened background illustration */}
      {template && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={template.image}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-125 object-cover opacity-30 blur-2xl brightness-[0.55] saturate-[0.85]"
            referrerPolicy="no-referrer"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 60% 42%, ${thematic.backdropTint} 0%, rgba(33,27,43,0.72) 48%, rgba(23,20,31,0.92) 100%)`
            }}
          />
          <div className={cn('absolute inset-0 bg-gradient-to-tr opacity-35', elementMeta.glowGradient)} />
        </div>
      )}

      {/* Layer 2: Thematic SVG backdrop ornament + calm ambient motes */}
      <EchoBackdropMotifSvg
        motif={thematic.motif}
        accentColor={thematic.accentHex}
        secondaryColor={thematic.secondaryHex}
        className="absolute inset-0 h-full w-full opacity-75"
      />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {AMBIENT_MOTES.map((mote, index) => (
          <span
            key={index}
            className="anim-echo-mote absolute rounded-full"
            style={{
              left: mote.left,
              top: mote.top,
              width: `${mote.size}px`,
              height: `${mote.size}px`,
              backgroundColor:
                index % 2 === 0 ? 'rgba(214, 184, 120, 0.48)' : 'rgba(167, 123, 190, 0.44)',
              animationDelay: mote.delay,
              animationDuration: mote.duration
            }}
          />
        ))}
      </div>

      {/* Layer 3: Centerpiece 3:4 HSR Light Cone-style layered collector card */}
      {template && (
        <div className="relative z-10 flex h-full w-full items-center justify-center px-4 py-3 sm:py-4">
          <motion.div
            key={`echo-card-stage-${template.id}`}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className={cn(
              'relative flex h-[86%] sm:h-[88%] aspect-[3/4] items-center justify-center',
              isDesktop ? 'lg:translate-x-14' : ''
            )}
          >
            {/* Archival angled backing plates behind the centerpiece card for tactile depth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -rotate-[4deg] scale-[0.985] rounded-xl border border-[#D6B878]/20 bg-[#211B2B]/85 shadow-[0_14px_34px_rgba(0,0,0,0.6)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rotate-[2.5deg] scale-[0.99] rounded-xl border border-[#A77BBE]/20 bg-[#30263C]/55"
            />

            {/* Soft halo rim directly behind card silhouette (restrained, zero neon) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-2xl opacity-55 blur-xl"
              style={{
                background: `radial-gradient(circle, ${thematic.backdropTint}, transparent 70%)`
              }}
            />

            <EchoCollectorCard template={template} size={isDesktop ? 'lg' : 'md'} className="h-full w-full" />
          </motion.div>
        </div>
      )}

      {/* Layer 4: Clean bottom gradient scrim & HSR unboxed metadata */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-20 bg-gradient-to-t from-[#17141F]/90 via-[#17141F]/35 to-transparent" />
      {isDesktop && template && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between px-5 pb-4 pt-8">
          <div className="max-w-[38%]">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className={elementMeta.textColor}>
                {template.elementalResonance ? elementMeta.ruName : 'Универсальный'}
              </span>
              <span className="text-[#A9A1B2]/45">·</span>
              <span className="text-[#D6B878]">S-Отголосок</span>
            </div>
            <div className="mt-0.5 text-xl font-extrabold leading-tight tracking-tight text-[#F1EDF4] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] xl:text-2xl">
              {template.name}
            </div>
          </div>
          <div className="flex items-center gap-0.5 text-[#D6B878]">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Star key={idx} className="h-4 w-4 fill-current drop-shadow-[0_2px_4px_rgba(0,0,0,0.75)]" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
