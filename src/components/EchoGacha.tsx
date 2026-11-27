import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Crosshair,
  Droplets,
  Flame,
  Flower2,
  Gem,
  Info,
  Music2,
  Shield,
  ShoppingBag,
  SkipForward,
  Snowflake,
  Sparkles,
  Star,
  X
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EchoInstance, EchoStatType, EchoTemplate, PlayerProfile } from '../types';
import { ECHO_TEMPLATES, LIMITED_ECHO_BANNER_IDS, STANDARD_ECHO_POOL } from '../data/echoes';
import { resolveEchoPullRarity } from '../lib/echoes';
import { CosmicComet } from './CosmicComet';
import { EchoBannerShowcase, EchoCollectorCard } from './EchoCollectorCard';
import { cn } from '../lib/utils';
import { getElementVisualMeta, useBannerCountdown } from '../lib/gachaUi';

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (profile: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
  onShowCharacterPrayers: () => void;
  onOpenShop?: () => void;
}

type EchoPullResult = {
  templateId: string;
  rarity: 'B' | 'A' | 'S';
  resonance?: number;
  isNew?: boolean;
  won5050?: boolean | null;
};

type PullStage = 'IDLE' | 'ANIMATING' | 'REVEALING' | 'SUMMARY';

const ECHO_STAT_LABELS: Record<EchoStatType, { label: string; isPercent: boolean }> = {
  hpPercent: { label: 'HP', isPercent: true },
  atkPercent: { label: 'ATK', isPercent: true },
  defPercent: { label: 'DEF', isPercent: true },
  spdPercent: { label: 'SPD', isPercent: true },
  critRate: { label: 'Крит. шанс', isPercent: true },
  critDamage: { label: 'Крит. урон', isPercent: true },
  atk: { label: 'ATK', isPercent: false },
  def: { label: 'DEF', isPercent: false }
};

const formatEchoMaxStat = (type: EchoStatType, maxValue: number): string => {
  const meta = ECHO_STAT_LABELS[type] || { label: type, isPercent: false };
  return `${meta.label} +${maxValue}${meta.isPercent ? '%' : ''}`;
};

export default function EchoGacha({
  profile,
  updateProfile,
  onBack,
  onShowCharacterPrayers,
  onOpenShop
}: Props) {
  const [results, setResults] = useState<EchoPullResult[]>([]);
  const [pullStage, setPullStage] = useState<PullStage>('IDLE');
  const [revealIndex, setRevealIndex] = useState(0);
  const [selectedBannerId, setSelectedBannerId] = useState('applause_in_an_empty_hall');
  const [showRatesModal, setShowRatesModal] = useState(false);

  const countdown = useBannerCountdown();

  const limitedBannerIds = LIMITED_ECHO_BANNER_IDS.filter(id => Boolean(ECHO_TEMPLATES[id]));
  const standardPoolTemplates: EchoTemplate[] = STANDARD_ECHO_POOL
    .map(id => ECHO_TEMPLATES[id])
    .filter((item): item is EchoTemplate => Boolean(item));
  const bannerIds = ['STANDARD', ...limitedBannerIds];
  const isStandardBanner = selectedBannerId === 'STANDARD';
  const template = isStandardBanner ? null : ECHO_TEMPLATES[selectedBannerId];

  const pity = isStandardBanner ? profile.standardEchoGachaPityS || 0 : profile.echoGachaPityS || 0;
  const pityA = isStandardBanner ? profile.standardEchoGachaPityA || 0 : profile.echoGachaPityA || 0;
  const isGuaranteed = Boolean(profile.echoGachaGuaranteed);
  const costPerPull = 160;
  const MAX_PITY_S = 80;
  const MAX_PITY_A = 10;

  const elementMeta = getElementVisualMeta(template?.elementalResonance?.element);

  const pull = (count: number) => {
    const totalCost = costPerPull * count;
    if (pullStage !== 'IDLE' || profile.gems < totalCost) return;
    if (!isStandardBanner && !template) return;

    const nextProfile: PlayerProfile = {
      ...profile,
      gems: profile.gems - totalCost,
      dailies: { ...profile.dailies, gachaPulls: profile.dailies.gachaPulls + count },
      echoes: profile.echoes.map(echo => ({ ...echo }))
    };
    const pullResults: EchoPullResult[] = [];
    let currentPity = isStandardBanner ? profile.standardEchoGachaPityS || 0 : profile.echoGachaPityS || 0;
    let currentPityA = isStandardBanner ? profile.standardEchoGachaPityA || 0 : profile.echoGachaPityA || 0;
    let currentGuaranteed = Boolean(profile.echoGachaGuaranteed);

    const templatesByRarity = {
      A: Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === 'A'),
      B: Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === 'B')
    };

    for (let index = 0; index < count; index += 1) {
      const pullRarity = resolveEchoPullRarity(Math.random(), currentPity, currentPityA);
      currentPity = pullRarity.pityS;
      currentPityA = pullRarity.pityA;
      const rarity = pullRarity.rarity;

      let pulledTemplate: EchoTemplate;
      let won5050: boolean | null = null;

      if (rarity === 'S') {
        const pickRandomStandard = () =>
          standardPoolTemplates[Math.floor(Math.random() * standardPoolTemplates.length)] || template!;

        if (isStandardBanner) {
          pulledTemplate = pickRandomStandard();
        } else if (currentGuaranteed) {
          pulledTemplate = template!;
          currentGuaranteed = false;
          won5050 = true;
        } else if (Math.random() < 0.5 || standardPoolTemplates.length === 0) {
          pulledTemplate = template!;
          currentGuaranteed = false;
          won5050 = true;
        } else {
          pulledTemplate = pickRandomStandard();
          currentGuaranteed = true;
          won5050 = false;
        }
      } else {
        pulledTemplate = templatesByRarity[rarity][Math.floor(Math.random() * templatesByRarity[rarity].length)];
      }

      const resonatingCopy = nextProfile.echoes.find(
        echo => echo.templateId === pulledTemplate.id && echo.resonance < 5
      );
      if (resonatingCopy) {
        resonatingCopy.resonance += 1;
        pullResults.push({
          templateId: pulledTemplate.id,
          rarity,
          resonance: resonatingCopy.resonance,
          isNew: false,
          won5050
        });
      } else {
        const newEcho: EchoInstance = {
          id: `echo_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          templateId: pulledTemplate.id,
          level: 1,
          ascension: 0,
          resonance: 1
        };
        nextProfile.echoes.push(newEcho);
        pullResults.push({
          templateId: pulledTemplate.id,
          rarity,
          resonance: 1,
          isNew: true,
          won5050
        });
      }
    }

    if (isStandardBanner) {
      nextProfile.standardEchoGachaPityS = currentPity;
      nextProfile.standardEchoGachaPityA = currentPityA;
    } else {
      nextProfile.echoGachaPityS = currentPity;
      nextProfile.echoGachaPityA = currentPityA;
      nextProfile.echoGachaGuaranteed = currentGuaranteed;
    }

    updateProfile(() => nextProfile);
    setResults(pullResults);
    setRevealIndex(0);
    setPullStage('ANIMATING');
  };

  const advanceReveal = () => {
    if (revealIndex < results.length - 1) {
      setRevealIndex(index => index + 1);
    } else {
      setPullStage('SUMMARY');
    }
  };

  const finishPull = () => {
    setResults([]);
    setRevealIndex(0);
    setPullStage('IDLE');
  };

  const showSummary = () => setPullStage('SUMMARY');
  const topRarity = results.some(result => result.rarity === 'S')
    ? 'S'
    : results.some(result => result.rarity === 'A')
      ? 'A'
      : 'B';
  const rarityStars = { S: 5, A: 4, B: 3 } as const;
  const rarityStyles = {
    S: { border: 'border-[#D6B878]/65', text: 'text-[#D6B878]', label: 'S · Легендарный' },
    A: { border: 'border-[#A77BBE]/45', text: 'text-[#A77BBE]', label: 'A · Редкий' },
    B: { border: 'border-white/[0.08]', text: 'text-sky-300/85', label: 'B · Обычный' }
  } as const;
  const revealResult = results[revealIndex];
  const revealTemplate = revealResult
    ? ECHO_TEMPLATES[revealResult.templateId]
    : template || standardPoolTemplates[0];

  const renderBannerIcon = (bannerId: string) => {
    if (bannerId === 'STANDARD') return <Sparkles className="h-4 w-4 text-purple-300" />;
    if (bannerId === 'streets_remember_rain') return <Droplets className="h-4 w-4 text-sky-300" />;
    if (bannerId === 'when_the_last_rose_burns') return <Flower2 className="h-4 w-4 text-rose-400" />;
    if (bannerId === 'oath_of_the_last_ember') return <Flame className="h-4 w-4 text-orange-300" />;
    if (bannerId === 'oath_that_outlived_eternity') return <Shield className="h-4 w-4 text-amber-300" />;
    if (bannerId === 'mirror_remembering_the_touch') return <Snowflake className="h-4 w-4 text-cyan-300" />;
    if (bannerId === 'where_flowers_remember_the_sea') return <Flower2 className="h-4 w-4 text-pink-300" />;
    if (bannerId === 'applause_in_an_empty_hall') return <Music2 className="h-4 w-4 text-purple-300" />;
    return <Crosshair className="h-4 w-4 text-red-300" />;
  };

  const renderArtworkStage = (isDesktop: boolean) => (
    <EchoBannerShowcase
      isStandardBanner={isStandardBanner}
      isDesktop={isDesktop}
      template={template}
      standardPoolTemplates={standardPoolTemplates}
    />
  );

  const renderEchoSpecsBlock = () => {
    if (isStandardBanner || !template) {
      return (
        <div className="border-t border-white/[0.06] pt-3">
          <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#A77BBE]">
            <span>Стандартный S-пул</span>
            <span className="font-wishes-mono text-[#A9A1B2]/75">Равные шансы</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {standardPoolTemplates.slice(0, 4).map(item => {
              const itemEl = getElementVisualMeta(item.elementalResonance?.element);
              return (
                <div key={item.id} className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#211B2B] lg:bg-[#30263C]/65 p-1.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-9 w-9 shrink-0 rounded-md object-cover object-top"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-bold text-[#F1EDF4] leading-tight">{item.name}</div>
                    <div className={cn('text-[10px] font-semibold leading-tight mt-0.5', itemEl.textColor)}>
                      {item.elementalResonance ? itemEl.ruName : 'Без элемента'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-2 border-t border-white/[0.06] pt-3 text-xs">
        <div className="flex flex-wrap items-center gap-2 font-wishes-mono text-[11px] text-[#D6B878]">
          <span>{formatEchoMaxStat(template.stats.first.type, template.stats.first.maxValue)}</span>
          <span className="text-[#A9A1B2]/45">·</span>
          <span>{formatEchoMaxStat(template.stats.second.type, template.stats.second.maxValue)}</span>
        </div>
        <div className="text-xs leading-relaxed text-[#A9A1B2]">
          <span className="font-bold text-[#F1EDF4]">{template.passive.name}:</span> {template.passive.description}
        </div>
        {template.elementalResonance && (
          <div className={cn('text-[11px] font-medium leading-snug', elementMeta.textColor)}>
            Резонанс ({elementMeta.ruName}): {template.elementalResonance.description}
          </div>
        )}
      </div>
    );
  };

  const renderPityBlock = (showDetailsButton: boolean) => {
    const remainS = MAX_PITY_S - pity;
    const remainA = MAX_PITY_A - pityA;
    const pctS = Math.min(100, Math.round((pity / MAX_PITY_S) * 100));
    const pctA = Math.min(100, Math.round((pityA / MAX_PITY_A) * 100));

    return (
      <div className="space-y-2.5 rounded-xl border border-white/[0.06] bg-[#211B2B]/90 lg:bg-[#30263C]/45 p-3.5">
        <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
          <span className="text-xs font-bold tracking-wide text-[#F1EDF4]/90">Гаранты и статус</span>
          {showDetailsButton && (
            <button
              onClick={() => setShowRatesModal(true)}
              className="flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#D58AB9] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
            >
              <Info className="h-3.5 w-3.5" />
              <span>Шансы и детали</span>
            </button>
          )}
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A9A1B2]">До гаранта S-ранга</span>
            <span className="font-wishes-mono font-bold text-[#D6B878]">
              {remainS} / {MAX_PITY_S}
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full rounded-full bg-[#D6B878] transition-all duration-300" style={{ width: `${pctS}%` }} />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#A9A1B2]">До гаранта A-ранга</span>
            <span className="font-wishes-mono font-bold text-[#A77BBE]">
              {remainA} / {MAX_PITY_A}
            </span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div className="h-full rounded-full bg-[#A77BBE] transition-all duration-300" style={{ width: `${pctA}%` }} />
          </div>
        </div>

        {!isStandardBanner && (
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-xs">
            <span className="text-[#A9A1B2]">Статус 50/50</span>
            {isGuaranteed ? (
              <span className="inline-flex items-center gap-1 font-bold text-emerald-300/90">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Гарантирован (100%)
              </span>
            ) : (
              <span className="font-bold text-[#D6B878]">Шанс 50/50</span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="font-wishes relative flex h-[100dvh] w-full max-w-[1320px] select-none flex-col overflow-hidden bg-[#17141F] text-[#F1EDF4] shadow-[0_24px_70px_rgba(0,0,0,0.75)] md:h-[min(92dvh,860px)] md:rounded-2xl md:border md:border-white/[0.07]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(167,123,190,0.06),transparent_60%),radial-gradient(ellipse_at_bottom_left,rgba(213,138,185,0.04),transparent_60%)]" />
      <div className={cn('pointer-events-none absolute inset-0 bg-gradient-to-tr opacity-20 transition-opacity duration-300', elementMeta.glowGradient)} />

      {pullStage === 'IDLE' && (
        <>
          {/* Sticky Top Bar */}
          <header className="relative z-30 flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#17141F]/95 px-3 backdrop-blur-md sm:h-14 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#D6B878]" />
              <h1 className="truncate whitespace-nowrap text-sm font-extrabold tracking-wide text-[#F1EDF4] sm:text-base">
                Молитвы
              </h1>
            </div>

            <div className="hidden items-center gap-1 rounded-xl border border-white/[0.06] bg-[#211B2B] p-1 md:flex">
              <button
                onClick={onShowCharacterPrayers}
                className="whitespace-nowrap rounded-lg px-4 py-1 text-xs font-bold text-[#A9A1B2] transition hover:bg-[#30263C]/50 hover:text-[#F1EDF4]"
              >
                Герои
              </button>
              <button className="whitespace-nowrap rounded-lg border border-[#A77BBE]/25 bg-[#30263C] px-4 py-1 text-xs font-bold text-[#F1EDF4]">
                Отголоски
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-[#211B2B] px-2.5 py-1.5">
                <Gem className="h-3.5 w-3.5 shrink-0 text-[#D58AB9]" />
                <span className="font-wishes-mono text-xs font-bold text-[#F1EDF4] sm:text-sm">
                  {profile.gems.toLocaleString()}
                </span>
              </div>
              <button
                onClick={onBack}
                aria-label="Закрыть"
                className="-mr-1.5 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#A9A1B2] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* MOBILE LAYOUT (< lg) */}
          <div className="relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden lg:hidden">
            {/* Mobile Switcher */}
            <div className="px-3 pt-2.5 md:hidden">
              <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/[0.06] bg-[#211B2B] p-1">
                <button
                  onClick={onShowCharacterPrayers}
                  className="min-h-[40px] whitespace-nowrap rounded-lg text-xs font-bold text-[#A9A1B2] transition hover:bg-[#30263C]/50 hover:text-[#F1EDF4]"
                >
                  Герои
                </button>
                <button className="min-h-[40px] whitespace-nowrap rounded-lg border border-[#A77BBE]/25 bg-[#30263C] text-xs font-bold text-[#F1EDF4]">
                  Отголоски
                </button>
              </div>
            </div>

            {/* Mobile Horizontal Banner Thumbnail Strip */}
            <div className="wishes-scrollbar flex w-full snap-x flex-nowrap items-center gap-2 overflow-x-auto px-3 py-2.5">
              {bannerIds.map(bannerId => {
                const isStd = bannerId === 'STANDARD';
                const banner = isStd ? null : ECHO_TEMPLATES[bannerId];
                const isActive = selectedBannerId === bannerId;
                return (
                  <button
                    key={bannerId}
                    onClick={() => setSelectedBannerId(bannerId)}
                    aria-pressed={isActive}
                    className={cn(
                      'group relative h-[54px] shrink-0 snap-start overflow-hidden rounded-lg border bg-[#211B2B] text-left transition-all duration-200',
                      isActive
                        ? 'w-36 border-[#D6B878]/55 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                        : 'w-24 border-white/[0.06] opacity-65 hover:opacity-95'
                    )}
                  >
                    {isStd ? (
                      <div
                        className={`absolute inset-0 grid ${
                          standardPoolTemplates.length === 2
                            ? 'grid-cols-2'
                            : standardPoolTemplates.length === 3
                              ? 'grid-cols-3'
                              : 'grid-cols-4'
                        }`}
                      >
                        {standardPoolTemplates.slice(0, 4).map(item => (
                          <img
                            key={item.id}
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    ) : (
                      banner && (
                        <img
                          src={banner.image}
                          alt={banner.name}
                          className="absolute inset-0 h-full w-full object-cover object-top"
                          referrerPolicy="no-referrer"
                        />
                      )
                    )}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-r from-[#17141F]/92 via-[#17141F]/60 to-transparent'
                          : 'bg-[#17141F]/65'
                      )}
                    />
                    {isActive ? (
                      <div className="relative z-10 flex h-full flex-col justify-center px-2.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#D6B878]">
                          {isStd ? 'Базовый' : 'Отголосок'}
                        </span>
                        <span className="truncate text-xs font-extrabold text-[#F1EDF4]">
                          {isStd ? 'Стандарт' : banner?.name}
                        </span>
                      </div>
                    ) : (
                      <div className="relative z-10 flex h-full flex-col items-center justify-center gap-0.5 px-1.5">
                        {renderBannerIcon(bannerId)}
                        <span className="w-full truncate text-center text-[10px] font-semibold text-[#F1EDF4]/85">
                          {isStd ? 'Стандарт' : banner?.name}
                        </span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile Artwork Showcase */}
            <div className="px-3">
              <motion.div
                key={`echo-mob-art-${selectedBannerId}`}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                {renderArtworkStage(false)}
              </motion.div>
            </div>

            {/* Mobile Info Below Art */}
            <motion.div
              key={`echo-mob-info-${selectedBannerId}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-3.5 px-3.5 pb-6 pt-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
                  <span className="font-bold text-[#D58AB9]">
                    {isStandardBanner ? 'Обычная молитва Отголосков' : template?.bannerLabel}
                  </span>
                  <span className="text-[#A9A1B2]/45">·</span>
                  <span className="inline-flex items-center gap-1 font-wishes-mono text-[#A9A1B2]">
                    <Clock className="h-3 w-3 text-[#A77BBE]" />
                    {isStandardBanner ? 'Постоянный баннер' : countdown.fullLabel}
                  </span>
                </div>

                <h2 className="text-xl font-extrabold tracking-tight text-[#F1EDF4] sm:text-2xl">
                  {isStandardBanner ? 'ОТГОЛОСКИ ПРОШЛОГО' : template?.name}
                </h2>

                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-sm">
                  <span className="font-bold text-[#F1EDF4]">
                    {isStandardBanner ? 'Стандартный пул S-ранга' : 'S-Отголосок'}
                  </span>
                  <span className="text-[#A9A1B2]/45">·</span>
                  <span className={cn('font-semibold', elementMeta.textColor)}>
                    {isStandardBanner
                      ? 'Все элементы'
                      : template?.elementalResonance
                        ? elementMeta.ruName
                        : 'Без элемента'}
                  </span>
                  <span className="text-[#A9A1B2]/45">·</span>
                  <span className="inline-flex items-center gap-0.5 text-[#D6B878]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#A9A1B2]">
                {isStandardBanner
                  ? 'Отдельный счётчик гаранта для Стандарта (80 / 10). S — 5%, A — 20%, B — 75%. S-Отголоски выбираются случайно из стандартного пула без 50/50.'
                  : 'Общий счётчик гаранта лимитных Отголосков (80 / 10). При выпадении S-ранга действует правило 50/50 со стандартным пулом.'}
              </p>

              {renderEchoSpecsBlock()}

              {renderPityBlock(true)}
            </motion.div>
          </div>

          {/* DESKTOP HSR-INSPIRED LAYOUT (>= lg) */}
          <div className="relative z-10 hidden min-h-0 flex-1 lg:grid lg:grid-cols-[216px_1fr] lg:grid-rows-[minmax(0,1fr)]">
            {/* Left Vertical Banner Rail */}
            <aside className="wishes-scrollbar flex min-h-0 flex-col gap-2 overflow-y-auto border-r border-white/[0.06] bg-[#17141F]/80 p-3">
              <div className="px-1 pb-1 text-[11px] font-bold uppercase tracking-wider text-[#A9A1B2]/70">
                Баннеры
              </div>
              {bannerIds.map(bannerId => {
                const isStd = bannerId === 'STANDARD';
                const banner = isStd ? null : ECHO_TEMPLATES[bannerId];
                const isActive = selectedBannerId === bannerId;
                return (
                  <button
                    key={bannerId}
                    onClick={() => setSelectedBannerId(bannerId)}
                    aria-pressed={isActive}
                    className={cn(
                      'group relative h-16 shrink-0 overflow-hidden rounded-xl border bg-[#211B2B] text-left transition-all duration-200',
                      isActive
                        ? 'border-[#D6B878]/55 shadow-[0_4px_14px_rgba(0,0,0,0.4)]'
                        : 'border-white/[0.06] opacity-65 hover:border-white/[0.14] hover:opacity-95'
                    )}
                  >
                    {isStd ? (
                      <div
                        className={`absolute inset-0 grid ${
                          standardPoolTemplates.length === 2
                            ? 'grid-cols-2'
                            : standardPoolTemplates.length === 3
                              ? 'grid-cols-3'
                              : 'grid-cols-4'
                        }`}
                      >
                        {standardPoolTemplates.slice(0, 4).map(item => (
                          <img
                            key={item.id}
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        ))}
                      </div>
                    ) : (
                      banner && (
                        <img
                          src={banner.image}
                          alt={banner.name}
                          className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                      )
                    )}
                    <div
                      className={cn(
                        'pointer-events-none absolute inset-0',
                        isActive
                          ? 'bg-gradient-to-r from-[#17141F]/95 via-[#17141F]/65 to-transparent'
                          : 'bg-gradient-to-r from-[#17141F]/90 via-[#17141F]/60 to-[#17141F]/30'
                      )}
                    />
                    <div className="relative z-10 flex h-full items-center gap-2 px-3">
                      <span className="shrink-0">{renderBannerIcon(bannerId)}</span>
                      <div className="min-w-0 flex-1">
                        <div className={cn('text-[10px] font-semibold', isActive ? 'text-[#D6B878]' : 'text-[#A9A1B2]')}>
                          {isStd ? 'Обычная' : 'Отголосок'}
                        </div>
                        <div className="truncate text-xs font-extrabold text-[#F1EDF4]">
                          {isStd ? 'Стандарт' : banner?.name}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Desktop Main Stage */}
            <main className="flex min-h-0 flex-col justify-center overflow-hidden p-5 xl:p-7">
              <motion.div
                key={`echo-desk-${selectedBannerId}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto grid h-full min-h-0 w-full max-w-[1040px] grid-cols-[340px_1fr] grid-rows-[minmax(0,1fr)] items-center gap-5 xl:grid-cols-[370px_1fr] xl:gap-7"
              >
                <div className="wishes-scrollbar max-h-full min-h-0 space-y-3.5 overflow-y-auto rounded-2xl border border-white/[0.07] bg-[#211B2B]/92 p-5 shadow-[0_14px_38px_rgba(0,0,0,0.45)] backdrop-blur-md">
                  <div className="space-y-1.5">
                    <div className="text-xs font-bold text-[#D58AB9]">
                      {isStandardBanner ? 'Обычная молитва Отголосков' : template?.bannerLabel}
                    </div>
                    <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#F1EDF4] xl:text-3xl">
                      {isStandardBanner ? 'ОТГОЛОСКИ ПРОШЛОГО' : template?.name}
                    </h2>
                    <div className="flex items-center gap-1.5 font-wishes-mono text-[11px] text-[#A9A1B2]">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#A77BBE]" />
                      <span>{isStandardBanner ? 'Постоянный баннер' : countdown.fullLabel}</span>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-[#A9A1B2]">
                    {isStandardBanner
                      ? 'Отдельный счётчик гаранта для Стандарта (80 / 10). S — 5%, A — 20%, B — 75%.'
                      : 'Общий счётчик гаранта лимитных Отголосков (80 / 10) с правилом 50/50.'}
                  </p>

                  {renderEchoSpecsBlock()}

                  {renderPityBlock(false)}
                </div>

                <div className="flex flex-col gap-3">{renderArtworkStage(true)}</div>
              </motion.div>
            </main>
          </div>

          {/* Sticky Bottom Action Bar */}
          <footer className="relative z-30 shrink-0 border-t border-white/[0.06] bg-[#17141F]/95 backdrop-blur-md">
            <div className="flex items-center gap-2 px-3 py-2 lg:hidden">
              {onOpenShop && (
                <button
                  onClick={onOpenShop}
                  className="flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-3 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C] active:scale-[0.98]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#D6B878]" />
                  <span>Обмен</span>
                </button>
              )}
              <button
                onClick={() => pull(1)}
                disabled={profile.gems < costPerPull}
                className="flex min-h-[44px] flex-1 flex-col items-center justify-center rounded-xl border border-white/15 bg-[#EAE4F0] px-2 py-1 text-[#17141F] shadow-sm transition hover:bg-[#F1EDF4] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="whitespace-nowrap text-xs font-extrabold tracking-wide">Молитва ×1</span>
                <span className="font-wishes-mono flex items-center gap-1 text-[11px] font-bold text-[#30263C]">
                  <Gem className="h-3 w-3 text-[#7D5793]" /> {costPerPull}
                </span>
              </button>
              <button
                onClick={() => pull(10)}
                disabled={profile.gems < costPerPull * 10}
                className="flex min-h-[44px] flex-[1.15] flex-col items-center justify-center rounded-xl border border-[#D58AB9]/25 bg-gradient-to-r from-[#7B5691] to-[#9E5F8A] px-2 py-1 text-[#F1EDF4] shadow-[0_4px_14px_rgba(0,0,0,0.35)] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <span className="whitespace-nowrap text-xs font-extrabold tracking-wide">Молитва ×10</span>
                <span className="font-wishes-mono flex items-center gap-1 text-[11px] font-bold text-[#F1EDF4]/90">
                  <Gem className="h-3 w-3 text-[#F1EDF4]/90" /> {costPerPull * 10}
                </span>
              </button>
            </div>

            <div className="hidden items-center justify-between px-6 py-3 lg:flex">
              <div className="flex items-center gap-2.5">
                {onOpenShop && (
                  <button
                    onClick={onOpenShop}
                    className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-4 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                  >
                    <ShoppingBag className="h-4 w-4 text-[#D6B878]" />
                    <span>Обмен</span>
                  </button>
                )}
                <button
                  onClick={() => setShowRatesModal(true)}
                  className="flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-xl border border-white/[0.08] bg-[#211B2B] px-4 text-xs font-bold text-[#F1EDF4] transition hover:bg-[#30263C]"
                >
                  <Info className="h-4 w-4 text-[#A77BBE]" />
                  <span>Шансы и детали</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => pull(1)}
                  disabled={profile.gems < costPerPull}
                  className="flex min-h-[48px] min-w-[176px] flex-col items-center justify-center rounded-xl border border-white/15 bg-[#EAE4F0] px-5 py-1.5 text-[#17141F] shadow-sm transition hover:bg-[#F1EDF4] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span className="whitespace-nowrap text-xs font-extrabold uppercase tracking-wider">
                    Молитва ×1
                  </span>
                  <span className="font-wishes-mono flex items-center gap-1 text-xs font-bold text-[#30263C]">
                    <Gem className="h-3 w-3 text-[#7D5793]" /> {costPerPull}
                  </span>
                </button>
                <button
                  onClick={() => pull(10)}
                  disabled={profile.gems < costPerPull * 10}
                  className="flex min-h-[48px] min-w-[196px] flex-col items-center justify-center rounded-xl border border-[#D58AB9]/25 bg-gradient-to-r from-[#7B5691] to-[#9E5F8A] px-6 py-1.5 text-[#F1EDF4] shadow-[0_6px_18px_rgba(0,0,0,0.38)] transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span className="whitespace-nowrap text-xs font-extrabold uppercase tracking-wider">
                    Молитва ×10
                  </span>
                  <span className="font-wishes-mono flex items-center gap-1 text-xs font-bold text-[#F1EDF4]/90">
                    <Gem className="h-3 w-3 text-[#F1EDF4]/90" /> {costPerPull * 10}
                  </span>
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      <AnimatePresence>
        {pullStage === 'ANIMATING' && (
          <CosmicComet
            theme={topRarity === 'S' ? 'GOLD' : topRarity === 'A' ? 'PURPLE' : 'BLUE'}
            isMulti={results.length > 1}
            subtitle={results.length > 1 ? `Молитва × 10 • ${topRarity}-ОТГОЛОСОК!` : `${topRarity}-ОТГОЛОСОК!`}
            onImpact={() => setPullStage('REVEALING')}
            onSkip={() => setPullStage('REVEALING')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {pullStage === 'REVEALING' && results[revealIndex] && (
          <motion.div
            key={`echo-reveal-${revealIndex}`}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-start overflow-y-auto bg-[#17141F] p-5 pb-12 pt-16 md:justify-center"
            onClick={advanceReveal}
          >
            {revealResult && (
              <div
                className={`pointer-events-none absolute inset-0 ${
                  revealResult.rarity === 'S'
                    ? 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(214,184,120,0.14)_0%,rgba(214,184,120,0.05)_32%,transparent_68%)]'
                    : revealResult.rarity === 'A'
                      ? 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(167,123,190,0.14)_0%,rgba(167,123,190,0.05)_32%,transparent_68%)]'
                      : 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(148,163,184,0.1)_0%,rgba(148,163,184,0.04)_32%,transparent_68%)]'
                }`}
              />
            )}
            <button
              onClick={event => {
                event.stopPropagation();
                showSummary();
              }}
              className="absolute right-4 top-4 z-50 flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-bold uppercase text-[#A9A1B2] transition hover:bg-[#30263C]/70 hover:text-[#F1EDF4]"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Пропустить всё</span>
            </button>

            <div className="relative">
              <h2 className="relative z-10 mb-2 text-center text-3xl font-extrabold uppercase tracking-tight text-[#F1EDF4] drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-5xl">
                {revealTemplate.name}
              </h2>
              <div className="relative z-10 mb-6 flex justify-center gap-1">
                {Array.from({ length: rarityStars[revealResult.rarity] }, (_, index) => (
                  <Star key={index} className={`h-6 w-6 fill-current ${rarityStyles[revealResult.rarity].text}`} />
                ))}
              </div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative z-10 mb-6 w-[210px] sm:w-[250px]"
            >
              <EchoCollectorCard template={revealTemplate} size="lg" className="w-full" />
            </motion.div>

            {revealResult.rarity === 'S' && revealResult.won5050 !== undefined && revealResult.won5050 !== null && (
              <div
                className={`relative z-10 mb-4 flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-center text-xs font-bold uppercase tracking-wider sm:text-sm ${
                  revealResult.won5050
                    ? 'border-emerald-500/35 bg-emerald-950/70 text-emerald-200'
                    : 'border-rose-400/35 bg-rose-950/70 text-rose-200'
                }`}
              >
                {revealResult.won5050 ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                    <span>Выигран 50/50!</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-rose-300" />
                    <span>Проигран 50/50 (Гарант на след. S-Отголосок)</span>
                  </>
                )}
              </div>
            )}

            {results[revealIndex].isNew ? (
              <div className="relative z-10 mt-2 flex items-center gap-2 rounded-xl border border-[#D6B878]/35 bg-[#211B2B] px-5 py-2 text-sm font-bold uppercase tracking-wider text-[#D6B878] shadow-md">
                <Sparkles className="h-4 w-4 text-[#D6B878]" />
                <span>Новый Отголосок получен!</span>
              </div>
            ) : (
              <div className="font-wishes-mono relative z-10 mt-2 rounded-xl border border-white/[0.07] bg-[#211B2B] px-4 py-1.5 text-sm text-[#F1EDF4]">
                R{results[revealIndex].resonance}
              </div>
            )}

            <div className="pointer-events-none mt-6 font-wishes-mono text-[11px] font-bold uppercase tracking-wider text-[#A9A1B2]/60">
              {revealIndex + 1} / {results.length} · Нажмите, чтобы продолжить
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pullStage === 'SUMMARY' && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 z-40 flex flex-col overflow-y-auto bg-[#17141F] p-4 sm:p-8"
          >
            <h2 className="mb-6 mt-2 text-center text-2xl font-extrabold uppercase tracking-wider text-[#F1EDF4] sm:text-3xl">
              Результат
            </h2>
            <div className="mx-auto grid w-full max-w-4xl grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center sm:gap-4">
              {results.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.04 }}
                  className={`relative flex flex-col items-center gap-2 overflow-hidden rounded-xl border bg-[#211B2B] p-2.5 text-center sm:w-32 ${rarityStyles[result.rarity].border}`}
                >
                  {result.rarity === 'S' && result.won5050 !== undefined && result.won5050 !== null && (
                    <div
                      className={`absolute left-1.5 top-1.5 z-20 rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        result.won5050
                          ? 'border-emerald-500/40 bg-emerald-950/85 text-emerald-200'
                          : 'border-rose-400/40 bg-rose-950/85 text-rose-200'
                      }`}
                    >
                      {result.won5050 ? 'Выигран' : '50/50'}
                    </div>
                  )}
                  <img
                    src={ECHO_TEMPLATES[result.templateId].image}
                    alt={ECHO_TEMPLATES[result.templateId].name}
                    className="aspect-video w-full rounded-lg bg-[#17141F] object-contain"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex gap-0.5">
                    {Array.from({ length: rarityStars[result.rarity] }, (_, starIndex) => (
                      <Star key={starIndex} className={`h-3 w-3 fill-current ${rarityStyles[result.rarity].text}`} />
                    ))}
                  </div>
                  <div className="flex min-h-8 items-center justify-center text-xs font-bold leading-tight text-[#F1EDF4]">
                    {ECHO_TEMPLATES[result.templateId].name}
                  </div>
                  {result.isNew ? (
                    <div className="w-full rounded-lg bg-[#D6B878] px-2 py-0.5 text-center text-[10px] font-extrabold uppercase text-[#17141F]">
                      Новый
                    </div>
                  ) : (
                    <div className="font-wishes-mono w-full rounded-lg bg-[#30263C] px-2 py-0.5 text-center text-[10px] font-bold text-[#F1EDF4]/85">
                      R{result.resonance}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
            <div className="mt-auto flex justify-center pb-4 pt-8">
              <button
                onClick={finishPull}
                className="min-h-[48px] rounded-xl bg-[#EAE4F0] px-12 py-3 text-sm font-extrabold uppercase tracking-wider text-[#17141F] shadow-md transition hover:bg-[#F1EDF4] active:scale-95"
              >
                Завершить
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRatesModal && pullStage === 'IDLE' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] flex items-center justify-center p-3 sm:p-6"
          >
            <div className="absolute inset-0 bg-[#17141F]/80 backdrop-blur-sm" onClick={() => setShowRatesModal(false)} />
            <motion.div
              initial={{ y: 30, scale: 0.96 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.96 }}
              className="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#211B2B] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#17141F]/65 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <Info className="h-5 w-5 text-[#A77BBE]" />
                  <h2 className="text-lg font-extrabold tracking-wide text-[#F1EDF4]">Детали молитвы</h2>
                </div>
                <button
                  onClick={() => setShowRatesModal(false)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#A9A1B2] transition hover:bg-[#30263C] hover:text-[#F1EDF4]"
                  aria-label="Закрыть"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="wishes-scrollbar flex flex-col gap-6 overflow-y-auto p-5 text-sm text-[#F1EDF4]/85 sm:p-6">
                <section>
                  <h3 className="mb-3 flex items-center gap-2 text-base font-bold uppercase tracking-wider text-[#F1EDF4]">
                    <Star className="h-4 w-4 fill-current text-[#D6B878]" />
                    Базовые шансы
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1 rounded-xl border border-[#D6B878]/25 bg-[#30263C]/70 p-4">
                      <span className="text-base font-extrabold text-[#D6B878]">5★ (S-ранг)</span>
                      <span className="font-wishes-mono text-xl text-[#F1EDF4]">5.0%</span>
                      <span className="mt-1 text-xs text-[#A9A1B2]">Гарант на 80-й молитве</span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-xl border border-[#A77BBE]/25 bg-[#30263C]/70 p-4">
                      <span className="text-base font-extrabold text-[#A77BBE]">4★ (A-ранг)</span>
                      <span className="font-wishes-mono text-xl text-[#F1EDF4]">20.0%</span>
                      <span className="mt-1 text-xs text-[#A9A1B2]">Гарант на 10-й молитве</span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-xl border border-white/[0.08] bg-[#30263C]/70 p-4">
                      <span className="text-base font-extrabold text-sky-300/85">3★ (B-ранг)</span>
                      <span className="font-wishes-mono text-xl text-[#F1EDF4]">75.0%</span>
                      <span className="mt-1 text-xs text-[#A9A1B2]">Случайный Отголосок из общего пула</span>
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-white/[0.06] bg-[#17141F]/65 p-4">
                  <h3 className="mb-2.5 text-sm font-bold uppercase tracking-wider text-[#F1EDF4]">
                    {isStandardBanner
                      ? 'Правила баннера «Отголоски Прошлого»'
                      : `Правила баннера «${template?.name}»`}
                  </h3>
                  <ul className="list-inside list-disc space-y-2 text-xs leading-relaxed text-[#A9A1B2] sm:text-sm">
                    {isStandardBanner ? (
                      <>
                        <li>
                          Все доступные стандартные Отголоски 5★, 4★ и 3★ имеют равный шанс выпадения внутри своей
                          редкости; проигрыша 50/50 на этом баннере нет.
                        </li>
                        <li>
                          Стандартный баннер ведёт собственные счётчики гаранта: S-Отголосок гарантирован не позднее
                          80-й молитвы, A-Отголосок — не позднее 10-й.
                        </li>
                      </>
                    ) : (
                      <>
                        <li>
                          <span className="font-bold text-[#D6B878]">Правило 50/50:</span> при выпадении S-ранга есть 50%
                          шанс получить Отголосок выбранного баннера — <strong className="text-[#F1EDF4]">{template?.name}</strong>.
                        </li>
                        <li>
                          Если выпал Отголосок из стандартного пула, следующий S-Отголосок на любом лимитном баннере
                          гарантированно (100%) будет баннерным.
                        </li>
                        <li>
                          Лимитные баннеры делят общий счётчик гаранта S (80) и A (10), отдельный от Стандартного
                          баннера.
                        </li>
                      </>
                    )}
                  </ul>
                </section>

                {(['S', 'A', 'B'] as const).map(rarity => {
                  const echoes =
                    rarity === 'S'
                      ? isStandardBanner
                        ? standardPoolTemplates
                        : [template, ...standardPoolTemplates].filter((item): item is EchoTemplate => Boolean(item))
                      : Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === rarity);
                  const sectionStyle =
                    rarity === 'S'
                      ? {
                          title: 'Список 5★ Отголосков (S-ранг)',
                          text: 'text-[#D6B878]',
                          chip: 'bg-[#30263C] border-[#D6B878]/35 text-[#F1EDF4]',
                          badge: 'Повышен шанс'
                        }
                      : rarity === 'A'
                        ? {
                            title: 'Список 4★ Отголосков (A-ранг)',
                            text: 'text-[#A77BBE]',
                            chip: 'bg-[#30263C] border-[#A77BBE]/35 text-[#F1EDF4]',
                            badge: ''
                          }
                        : {
                            title: 'Список 3★ Отголосков (B-ранг)',
                            text: 'text-sky-300/85',
                            chip: 'bg-[#17141F]/70 border-white/[0.06] text-[#A9A1B2]',
                            badge: ''
                          };
                  return (
                    <section key={rarity}>
                      <h3 className={`mb-3 text-sm font-bold uppercase tracking-wider ${sectionStyle.text}`}>
                        {sectionStyle.title}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {echoes.map(echo => {
                          const isFeatured = rarity === 'S' && !isStandardBanner && echo.id === selectedBannerId;
                          return (
                            <div
                              key={echo.id}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${
                                isFeatured ? sectionStyle.chip : 'border-white/[0.06] bg-[#17141F]/70 text-[#A9A1B2]'
                              }`}
                            >
                              <span>{echo.name}</span>
                              {isFeatured && (
                                <span className="ml-1 rounded bg-[#D6B878]/20 px-1.5 py-0.5 text-[10px] uppercase text-[#D6B878]">
                                  {sectionStyle.badge}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
