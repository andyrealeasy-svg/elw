import React, { useState } from 'react';
import { AudioLines, BookOpen, CheckCircle2, Diamond, Sparkles, Star } from 'lucide-react';
import { motion } from 'motion/react';
import { Element, EchoInstance, EchoStatType, EchoTemplate } from '../types';
import { getEchoStatValue } from '../data/echoes';
import { cn } from '../lib/utils';
import { getElementVisualMeta } from '../lib/gachaUi';
import { getEchoPassiveSummary, getEchoThematicVisual } from '../lib/echoVisuals';
import { EchoBackdropMotifSvg, EchoCollectorCard } from './EchoCollectorCard';

const ECHO_STAT_LABELS: Record<EchoStatType, string> = {
  hpPercent: 'HP',
  atkPercent: 'ATK',
  defPercent: 'DEF',
  atk: 'ATK',
  def: 'DEF',
  critRate: 'Крит. шанс',
  critDamage: 'Крит. урон',
  spdPercent: 'SPD'
};

const formatEchoStatValue = (type: EchoStatType, value: number): string =>
  `${type === 'atk' || type === 'def' ? Math.round(value) : value.toFixed(1)}${type === 'atk' || type === 'def' ? '' : '%'}`;

const RARITY_BADGE_META = {
  S: {
    stars: 5,
    label: 'S · Легендарный',
    badgeClass: 'border-[#D6B878]/45 bg-[#D6B878]/10 text-[#D6B878]',
    starClass: 'text-[#D6B878]'
  },
  A: {
    stars: 4,
    label: 'A · Редкий',
    badgeClass: 'border-[#C8BED6]/35 bg-[#A77BBE]/12 text-[#C8BED6]',
    starClass: 'text-[#C8BED6]'
  },
  B: {
    stars: 3,
    label: 'B · Обычный',
    badgeClass: 'border-white/15 bg-[#30263C]/55 text-[#A9A1B2]',
    starClass: 'text-[#A9A1B2]'
  }
} as const;

const STAGE_MOTES = [
  { left: '14%', top: '20%', size: 4, delay: '0s', duration: '6.6s' },
  { left: '82%', top: '24%', size: 3.5, delay: '1.2s', duration: '7.4s' },
  { left: '20%', top: '72%', size: 3, delay: '2.1s', duration: '6.8s' },
  { left: '84%', top: '68%', size: 4.5, delay: '0.8s', duration: '7.9s' },
  { left: '48%', top: '12%', size: 3, delay: '1.7s', duration: '6.3s' },
  { left: '54%', top: '84%', size: 3.5, delay: '2.6s', duration: '7.1s' }
] as const;

interface EchoShowcasePanelProps {
  selectedCharId: string;
  charElement: Element;
  equippedEcho: EchoInstance | undefined;
  equippedEchoTemplate: EchoTemplate | null;
  echoLevelCap: number;
  echoUpgradeCost: { exp: number; gold: number } | null;
  echoAscensionCost: { exp: number; gold: number } | null;
  echoCanLevel: boolean;
  echoCanAscend: boolean;
  onLevelUp: () => void;
  onAscend: () => void;
  onUnequip: () => void;
  onChangeEcho: () => void;
  onOpenCollection: () => void;
}

export const EchoShowcasePanel: React.FC<EchoShowcasePanelProps> = ({
  selectedCharId,
  charElement,
  equippedEcho,
  equippedEchoTemplate,
  echoLevelCap,
  echoUpgradeCost,
  echoAscensionCost,
  echoCanLevel,
  echoCanAscend,
  onLevelUp,
  onAscend,
  onUnequip,
  onChangeEcho,
  onOpenCollection
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  if (!equippedEcho || !equippedEchoTemplate) {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#17141F] p-6 sm:p-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(167,123,190,0.09),transparent_68%)]" />
        <div className="relative z-10 flex flex-col items-center justify-center gap-5 text-center">
          <div className="relative flex aspect-[3/4] w-[136px] flex-col items-center justify-center rounded-xl border border-dashed border-[#A77BBE]/30 bg-[#211B2B]/70 shadow-[0_14px_34px_rgba(0,0,0,0.5)]">
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-white/[0.05]" />
            <AudioLines className="h-9 w-9 text-[#A77BBE]/55" />
            <span className="mt-2 px-3 text-[10px] font-bold uppercase tracking-widest text-[#A9A1B2]/65">
              Пустой слот
            </span>
          </div>
          <div className="max-w-sm">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#F1EDF4]">
              Отголосок не экипирован
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#A9A1B2]">
              Выберите коллекционную карточку Отголоска, чтобы усилить характеристики и активировать пассивное созвучие.
            </p>
          </div>
          <button
            onClick={onOpenCollection}
            className="min-h-[44px] rounded-xl border border-[#A77BBE]/30 bg-[#30263C] px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider text-[#F1EDF4] shadow-md transition hover:border-[#D6B878]/45 hover:bg-[#3B2E4B] active:scale-[0.98]"
          >
            Выбрать Отголосок
          </button>
        </div>
      </div>
    );
  }

  const rarityMeta = RARITY_BADGE_META[equippedEchoTemplate.rarity];
  const thematic = getEchoThematicVisual(equippedEchoTemplate.id);
  const elementMeta = getElementVisualMeta(equippedEchoTemplate.elementalResonance?.element);

  const elementalActive = charElement === equippedEchoTemplate.elementalResonance?.element;
  const personalActive = Boolean(equippedEchoTemplate.personalResonance?.characterIds.includes(selectedCharId));

  const firstStatVal = formatEchoStatValue(
    equippedEchoTemplate.stats.first.type,
    getEchoStatValue(equippedEchoTemplate, 'first', equippedEcho.level)
  );
  const secondStatVal = formatEchoStatValue(
    equippedEchoTemplate.stats.second.type,
    getEchoStatValue(equippedEchoTemplate, 'second', equippedEcho.level)
  );
  const levelProgressPct = Math.min(100, Math.round((equippedEcho.level / equippedEchoTemplate.maxLevel) * 100));

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-ny * 8).toFixed(2)),
      ry: Number((nx * 8).toFixed(2))
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="grid grid-cols-1 gap-4 overflow-x-hidden pb-6 lg:grid-cols-[248px_1fr] lg:items-start lg:gap-5 xl:grid-cols-[264px_1fr]">
      {/* LEFT AREA: Atmospheric HSR Light Cone-inspired 3:4 Presentation Stage */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.07] bg-[#17141F] px-4 py-6 shadow-[0_16px_44px_rgba(0,0,0,0.55)] lg:sticky lg:top-0 lg:min-h-[420px] lg:py-7"
      >
        {/* Subtle blurred copy of artwork in deep background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <img
            src={equippedEchoTemplate.image}
            alt=""
            aria-hidden="true"
            className="h-full w-full scale-125 object-cover opacity-[0.16] blur-2xl brightness-[0.55] saturate-[0.8]"
            referrerPolicy="no-referrer"
          />
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse at 50% 42%, ${thematic.backdropTint} 0%, rgba(33,27,43,0.72) 52%, rgba(23,20,31,0.95) 100%)`
            }}
          />
        </div>

        {/* Thematic geometric/magical SVG backdrop symbols */}
        <EchoBackdropMotifSvg
          motif={thematic.motif}
          accentColor={thematic.accentHex}
          secondaryColor={thematic.secondaryHex}
          className="absolute inset-0 h-full w-full opacity-70"
        />

        {/* Gentle ambient drifting particles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {STAGE_MOTES.map((mote, index) => (
            <span
              key={index}
              className="anim-echo-mote absolute rounded-full"
              style={{
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                backgroundColor:
                  index % 2 === 0 ? 'rgba(214, 184, 120, 0.45)' : 'rgba(167, 123, 190, 0.4)',
                animationDelay: mote.delay,
                animationDuration: mote.duration
              }}
            />
          ))}
        </div>

        {/* Floating 3:4 Collector Card with depth backing plates & pointer parallax */}
        <motion.div
          key={`equipped-echo-stage-${equippedEcho.id}-${equippedEchoTemplate.id}`}
          initial={{ opacity: 0, y: 12, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="relative z-10 flex w-full flex-col items-center"
        >
          <div
            className="anim-echo-float relative w-[184px] sm:w-[208px] lg:w-[196px] xl:w-[210px]"
            style={{ perspective: '900px' }}
          >
            <div
              className="relative transition-transform duration-200 ease-out"
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
              }}
            >
              {/* Angled archival backing plates */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -rotate-[4deg] scale-[0.985] rounded-xl border border-[#D6B878]/20 bg-[#211B2B]/85 shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rotate-[2.5deg] scale-[0.99] rounded-xl border border-[#A77BBE]/20 bg-[#30263C]/55"
              />

              {/* Subtle pedestal rim behind card silhouette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-2xl opacity-50 blur-xl"
                style={{
                  background: `radial-gradient(circle, ${thematic.backdropTint}, transparent 72%)`
                }}
              />

              <EchoCollectorCard template={equippedEchoTemplate} size="lg" className="w-full" />
            </div>
          </div>

          {/* Ground reflection horizon & rarity stars beneath the card */}
          <div className="mt-4 flex flex-col items-center gap-1.5 text-center">
            <div
              aria-hidden="true"
              className="h-px w-36 bg-gradient-to-r from-transparent via-[#D6B878]/45 to-transparent"
            />
            <div className={cn('flex items-center gap-1', rarityMeta.starClass)}>
              {Array.from({ length: rarityMeta.stars }).map((_, idx) => (
                <Star key={idx} className="h-3.5 w-3.5 fill-current drop-shadow-[0_1px_4px_rgba(0,0,0,0.75)]" />
              ))}
            </div>
            <p className="max-w-[210px] text-[11px] font-medium leading-snug text-[#A9A1B2]">
              {thematic.subtitle}
            </p>
          </div>
        </motion.div>
      </div>

      {/* RIGHT AREA: Structured Echo Information, Progression & Controls */}
      <div className="min-w-0 space-y-3.5">
        {/* Header Card */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#211B2B]/90 p-4 shadow-[0_10px_28px_rgba(0,0,0,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider',
                  rarityMeta.badgeClass
                )}
              >
                <Sparkles className="h-3 w-3" />
                {rarityMeta.label}
              </span>
              {equippedEchoTemplate.elementalResonance && (
                <span
                  className={cn(
                    'rounded-lg border border-white/[0.08] bg-[#30263C]/70 px-2 py-0.5 text-[10px] font-bold',
                    elementMeta.textColor
                  )}
                >
                  {elementMeta.ruName}
                </span>
              )}
            </div>

            {/* Resonance R1-R5 badge + pips */}
            <div className="flex items-center gap-2 rounded-lg border border-[#D6B878]/25 bg-[#17141F]/80 px-2.5 py-1">
              <span className="font-mono text-[11px] font-extrabold text-[#D6B878]">
                R{equippedEcho.resonance}
              </span>
              <div className="flex items-center gap-0.5" aria-label={`Резонанс ${equippedEcho.resonance} из 5`}>
                {[1, 2, 3, 4, 5].map(step => (
                  <span
                    key={step}
                    className={cn(
                      'h-1.5 w-1.5 rounded-full',
                      step <= equippedEcho.resonance ? 'bg-[#D6B878]' : 'bg-white/15'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <h3 className="mt-2.5 text-lg font-extrabold leading-tight tracking-tight text-[#F1EDF4] sm:text-xl">
            {equippedEchoTemplate.name}
          </h3>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-2 text-xs text-[#A9A1B2]">
            <span className="font-mono">
              Уровень <strong className="text-[#F1EDF4]">{equippedEcho.level}</strong> / {equippedEchoTemplate.maxLevel}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px]">Возвышение {equippedEcho.ascension}/3</span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3].map(tier => (
                  <Diamond
                    key={tier}
                    className={cn(
                      'h-2.5 w-2.5',
                      tier <= equippedEcho.ascension
                        ? 'fill-[#D6B878] text-[#D6B878]'
                        : 'text-white/20'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Two Stats */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#211B2B]/85 p-4">
          <h4 className="mb-2.5 text-[10px] font-extrabold uppercase tracking-widest text-[#A9A1B2]">
            Характеристики
          </h4>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/[0.06] bg-[#17141F]/80 px-3 py-2.5">
              <div className="text-[11px] font-semibold text-[#A9A1B2]">
                {ECHO_STAT_LABELS[equippedEchoTemplate.stats.first.type]}
              </div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-[#D6B878]">
                +{firstStatVal}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#17141F]/80 px-3 py-2.5">
              <div className="text-[11px] font-semibold text-[#A9A1B2]">
                {ECHO_STAT_LABELS[equippedEchoTemplate.stats.second.type]}
              </div>
              <div className="mt-0.5 font-mono text-sm font-extrabold text-[#F1EDF4]">
                +{secondStatVal}
              </div>
            </div>
          </div>
        </div>

        {/* Passive Ability */}
        <div className="rounded-2xl border border-[#A77BBE]/25 bg-[#211B2B]/90 p-4">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#D58AB9]">
              {equippedEchoTemplate.passive.name}
            </h4>
            <span className="font-mono text-[10px] font-bold text-[#A77BBE]">
              Пассивный эффект
            </span>
          </div>
          <p className="text-xs leading-relaxed text-[#A9A1B2]">
            {equippedEchoTemplate.passive.description}
          </p>
          <div className="mt-2.5 rounded-xl border border-white/[0.06] bg-[#17141F]/75 px-3 py-2 text-xs font-semibold text-[#F1EDF4]">
            {getEchoPassiveSummary(equippedEchoTemplate, equippedEcho.resonance)}
          </div>
        </div>

        {/* Elemental & Personal Harmony */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
          {[
            {
              title: 'Элементальное Созвучие',
              active: elementalActive,
              description: equippedEchoTemplate.elementalResonance?.description || 'Нет элементального созвучия.'
            },
            {
              title: 'Персональное Созвучие',
              active: personalActive,
              description: equippedEchoTemplate.personalResonance?.description || 'Нет персонального созвучия.'
            }
          ].map(item => (
            <div
              key={item.title}
              className={cn(
                'rounded-2xl border p-3.5 transition-colors',
                item.active
                  ? 'border-[#D6B878]/35 bg-[#30263C]/45'
                  : 'border-white/[0.06] bg-[#17141F]/70 opacity-75'
              )}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-[#F1EDF4]/85">
                  {item.title}
                </h4>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider',
                    item.active
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-white/[0.05] text-[#A9A1B2]/60'
                  )}
                >
                  {item.active && <CheckCircle2 className="h-3 w-3" />}
                  {item.active ? 'Активно' : 'Неактивно'}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#A9A1B2]">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Progression & Upgrade Controls */}
        <div className="rounded-2xl border border-white/[0.07] bg-[#211B2B]/90 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#F1EDF4]">
                {equippedEcho.level < echoLevelCap
                  ? 'Улучшение'
                  : equippedEcho.ascension < 3
                    ? 'Возвышение доступно'
                    : 'Максимальный уровень'}
              </h4>
              <p className="mt-1 font-mono text-[11px] text-[#A9A1B2]">
                {equippedEcho.level < echoLevelCap && echoUpgradeCost
                  ? `${echoUpgradeCost.exp.toLocaleString()} EXP · ${echoUpgradeCost.gold.toLocaleString()} золота`
                  : echoAscensionCost && equippedEcho.ascension < 3
                    ? `${echoAscensionCost.exp.toLocaleString()} EXP · ${echoAscensionCost.gold.toLocaleString()} золота`
                    : 'Уровень и возвышение максимальны'}
              </p>
            </div>

            {equippedEcho.level < echoLevelCap ? (
              <button
                onClick={onLevelUp}
                disabled={!echoCanLevel}
                className="min-h-[38px] rounded-xl border border-[#A77BBE]/35 bg-[#30263C] px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#F1EDF4] transition hover:border-[#D58AB9]/45 hover:bg-[#3C2F4C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
              >
                Улучшить
              </button>
            ) : equippedEcho.ascension < 3 ? (
              <button
                onClick={onAscend}
                disabled={!echoCanAscend}
                className="min-h-[38px] rounded-xl border border-[#D6B878]/50 bg-[#D6B878] px-4 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#17141F] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
              >
                Возвысить
              </button>
            ) : null}
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#17141F]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#A77BBE] to-[#D6B878] transition-all duration-300"
              style={{ width: `${levelProgressPct}%` }}
            />
          </div>
        </div>

        {/* Management Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onChangeEcho}
            className="min-h-[42px] rounded-xl border border-white/[0.08] bg-[#211B2B] px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#F1EDF4] transition hover:border-[#A77BBE]/40 hover:bg-[#30263C]"
          >
            Сменить
          </button>
          <button
            onClick={onUnequip}
            className="min-h-[42px] rounded-xl border border-rose-500/25 bg-rose-950/25 px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-rose-300 transition hover:bg-rose-950/45"
          >
            Снять
          </button>
          <button
            onClick={onOpenCollection}
            className="min-h-[42px] rounded-xl border border-[#D58AB9]/25 bg-gradient-to-r from-[#7B5691] to-[#9E5F8A] px-3 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#F1EDF4] transition hover:brightness-105"
          >
            Коллекция
          </button>
        </div>

        {/* Collapsible Lore History */}
        <details className="group rounded-2xl border border-white/[0.07] bg-[#211B2B]/80 p-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-extrabold uppercase tracking-widest text-[#A9A1B2] transition group-open:text-[#F1EDF4]">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#D6B878]" />
              История
            </span>
            <span className="text-[10px] font-semibold lowercase text-[#A9A1B2]/65 group-open:hidden">
              раскрыть
            </span>
          </summary>
          <p className="mt-3 whitespace-pre-line border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-[#A9A1B2]">
            {equippedEchoTemplate.history}
          </p>
        </details>
      </div>
    </div>
  );
};
