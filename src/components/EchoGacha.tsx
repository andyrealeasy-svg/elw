import React, { useState } from 'react';
import { ArrowLeft, Crosshair, Droplets, Flame, Flower2, Gem, Info, SkipForward, Sparkles, Star, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EchoInstance, PlayerProfile } from '../types';
import { ECHO_TEMPLATES } from '../data/echoes';
import { resolveEchoPullRarity } from '../lib/echoes';
import { CosmicComet } from './CosmicComet';

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (profile: PlayerProfile) => PlayerProfile) => void;
  onBack: () => void;
  onShowCharacterPrayers: () => void;
}

type EchoPullResult = {
  templateId: string;
  rarity: 'B' | 'A' | 'S';
  resonance?: number;
  isNew?: boolean;
};

type PullStage = 'IDLE' | 'ANIMATING' | 'REVEALING' | 'SUMMARY';

export default function EchoGacha({ profile, updateProfile, onBack, onShowCharacterPrayers }: Props) {
  const [results, setResults] = useState<EchoPullResult[]>([]);
  const [pullStage, setPullStage] = useState<PullStage>('IDLE');
  const [revealIndex, setRevealIndex] = useState(0);
  const [selectedBannerId, setSelectedBannerId] = useState('streets_remember_rain');
  const [showRatesModal, setShowRatesModal] = useState(false);
  const pity = profile.echoGachaPityS || 0;
  const pityA = profile.echoGachaPityA || 0;
  const costPerPull = 160;
  const bannerIds = Object.values(ECHO_TEMPLATES)
    .filter(echo => echo.rarity === 'S')
    .map(echo => echo.id);
  const template = ECHO_TEMPLATES[selectedBannerId];
  const elementNames: Record<string, string> = {
    Hydro: 'Гидро',
    Pyro: 'Пиро',
    Dendro: 'Дендро',
    Electro: 'Электро',
    Cryo: 'Крио',
    Geo: 'Гео',
    Physical: 'Физический'
  };
  const bannerAccent = selectedBannerId === 'when_the_last_rose_burns'
    ? 'from-rose-500/25 via-red-500/10'
    : selectedBannerId === 'oath_of_the_last_ember'
      ? 'from-orange-500/25 via-amber-500/10'
      : selectedBannerId === 'the_right_of_the_last_shot'
        ? 'from-red-500/25 via-rose-500/10'
        : 'from-sky-500/25 via-blue-500/10';

  const pull = (count: number) => {
    const totalCost = costPerPull * count;
    if (pullStage !== 'IDLE' || profile.gems < totalCost) return;

    const nextProfile: PlayerProfile = {
      ...profile,
      gems: profile.gems - totalCost,
      dailies: { ...profile.dailies, gachaPulls: profile.dailies.gachaPulls + count },
      echoes: profile.echoes.map(echo => ({ ...echo }))
    };
    const pullResults: EchoPullResult[] = [];
    let currentPity = pity;
    let currentPityA = pityA;
    const templatesByRarity = {
      A: Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === 'A'),
      B: Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === 'B')
    };

    for (let index = 0; index < count; index += 1) {
      const pullRarity = resolveEchoPullRarity(Math.random(), currentPity, currentPityA);
      currentPity = pullRarity.pityS;
      currentPityA = pullRarity.pityA;
      const rarity = pullRarity.rarity;
      const pulledTemplate = rarity === 'S'
        ? template
        : templatesByRarity[rarity][Math.floor(Math.random() * templatesByRarity[rarity].length)];
      const resonatingCopy = nextProfile.echoes.find(
        echo => echo.templateId === pulledTemplate.id && echo.resonance < 5
      );
      if (resonatingCopy) {
        resonatingCopy.resonance += 1;
        pullResults.push({
          templateId: pulledTemplate.id,
          rarity,
          resonance: resonatingCopy.resonance,
          isNew: false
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
        pullResults.push({ templateId: pulledTemplate.id, rarity, resonance: 1, isNew: true });
      }
    }

    nextProfile.echoGachaPityS = currentPity;
    nextProfile.echoGachaPityA = currentPityA;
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
    S: { border: 'border-yellow-500', text: 'text-yellow-400', label: 'S • Легендарный' },
    A: { border: 'border-purple-500', text: 'text-purple-400', label: 'A • Редкий' },
    B: { border: 'border-sky-500', text: 'text-sky-400', label: 'B • Обычный' }
  } as const;
  const revealResult = results[revealIndex];
  const revealTemplate = revealResult ? ECHO_TEMPLATES[revealResult.templateId] : template;

  return (
    <div className="relative flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden border-4 border-white/5 bg-gradient-to-br from-indigo-950 via-purple-950 to-black font-sans text-white/90 shadow-2xl md:h-[82vh] md:min-h-[620px] md:rounded-2xl">
      {pullStage === 'IDLE' && (
        <>
          <div className="absolute left-0 right-0 top-0 z-10 flex shrink-0 items-center justify-between border-b border-white/5 bg-[#080910]/95 p-4">
            <div className="flex items-center gap-4">
              <button onClick={onBack} className="rounded p-2 transition hover:bg-white/10" aria-label="Назад">
                <ArrowLeft className="h-6 w-6" />
              </button>
              <h1 className="bg-gradient-to-r from-pink-300 to-purple-400 bg-clip-text text-xl font-bold uppercase tracking-widest text-transparent">
                Молитвы
              </h1>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#111111] px-4 py-1.5">
              <Gem className="h-4 w-4 text-pink-400" />
              <span className="font-mono font-bold">{profile.gems.toLocaleString()}</span>
            </div>
          </div>

          <main className="mt-16 flex-1 overflow-y-auto p-4 pb-12 sm:p-8">
            <div className="relative z-10 mx-auto flex w-full flex-col items-center">
              <div className="mb-5 flex w-full max-w-md gap-2 rounded-2xl border border-white/10 bg-black/30 p-1.5">
                <button onClick={onShowCharacterPrayers} className="flex-1 rounded-xl px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white/45 transition hover:bg-white/5 hover:text-white/80">
                  Герои
                </button>
                <button className="flex-1 rounded-xl bg-white/10 px-4 py-2.5 text-[10px] font-black uppercase tracking-widest text-white">
                  Отголоски
                </button>
              </div>

              <div className="custom-scrollbar mb-8 flex w-full max-w-full shrink-0 flex-nowrap justify-start gap-3 overflow-x-auto px-4 pb-2 md:justify-center">
                {bannerIds.map(bannerId => {
                  const banner = ECHO_TEMPLATES[bannerId];
                  const isActive = selectedBannerId === bannerId;
                  return (
                    <button
                      key={bannerId}
                      onClick={() => setSelectedBannerId(bannerId)}
                      aria-pressed={isActive}
                      className={`group relative h-16 shrink-0 overflow-hidden rounded-2xl border bg-[#0a0a0a] transition-all duration-300 sm:h-20 ${
                        isActive
                          ? 'w-48 border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)] sm:w-56'
                          : 'w-20 border-white/5 opacity-60 hover:border-white/20 hover:opacity-100 sm:w-24'
                      }`}
                    >
                      <img
                        src={banner.image}
                        alt={banner.name}
                        className={`absolute inset-0 h-full w-full object-cover object-top transition-all duration-500 ${
                          isActive
                            ? 'scale-100 opacity-90'
                            : 'scale-105 opacity-35 grayscale group-hover:scale-100 group-hover:opacity-70 group-hover:grayscale-0'
                        }`}
                        referrerPolicy="no-referrer"
                      />
                      <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
                      {isActive ? (
                        <span className="absolute inset-0 z-10 flex flex-col items-start justify-center px-3 text-left">
                          <span className="text-[9px] font-black uppercase tracking-widest text-white/50">
                            Отголосок
                          </span>
                          <span className="truncate text-xs font-black uppercase tracking-widest text-white drop-shadow-[0_2px_4px_rgba(0,0,0,1)] sm:text-sm">
                            {banner.name}
                          </span>
                        </span>
                      ) : (
                        <span className="absolute inset-0 z-10 flex w-full items-center justify-center opacity-80 transition-opacity group-hover:opacity-100">
                          {bannerId === 'streets_remember_rain' ? (
                            <Droplets className="h-4 w-4 text-sky-300" />
                          ) : bannerId === 'when_the_last_rose_burns' ? (
                            <Flower2 className="h-4 w-4 text-rose-400" />
                          ) : bannerId === 'oath_of_the_last_ember' ? (
                            <Flame className="h-4 w-4 text-orange-300" />
                          ) : (
                            <Crosshair className="h-4 w-4 text-red-300" />
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="relative mb-6 h-[250px] w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#0a0a0a] shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:h-[280px] md:h-[320px]">
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-tr ${bannerAccent} to-transparent`} />
                <div className="pointer-events-none absolute inset-y-0 right-0 aspect-[3/4] h-full overflow-hidden">
                  <img
                    src={template.image}
                    alt={template.name}
                    className="h-full w-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/70 via-transparent to-[#0a0a0a]/10" />
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/20" />
                <div className="absolute inset-0 z-10 flex flex-col justify-between p-4 sm:p-6">
                  <div className="max-w-[96%]">
                    <span className="inline-flex rounded border border-sky-300/40 bg-sky-950/70 px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-sky-300">
                      {template.bannerLabel}
                    </span>
                    <h2 className="mt-1 text-2xl font-black italic uppercase tracking-tighter text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)] sm:text-4xl md:text-5xl">
                      {template.name}
                    </h2>
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-yellow-500/40 bg-yellow-500/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-yellow-500">
                        S-Отголосок
                      </span>
                      <span className="text-xs font-mono font-bold text-white/70">
                        [{template.elementalResonance
                          ? elementNames[template.elementalResonance.element]
                          : 'Без элемента'}]
                      </span>
                    </div>
                    <div className="mt-1 flex gap-0.5">
                      {Array.from({ length: 5 }, (_, index) => (
                        <Star
                          key={index}
                          className="h-4 w-4 animate-pulse fill-current text-yellow-400 drop-shadow-[0_2px_3px_rgba(0,0,0,0.8)]"
                          style={{ animationDelay: `${index * 150}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="z-10 mb-8 flex w-full max-w-lg flex-col gap-2.5 rounded-2xl border border-white/5 bg-[#0c0d16]/90 p-4 text-xs shadow-xl sm:text-sm">
                <div className="mb-1 flex items-center justify-between border-b border-white/5 pb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">Статистика молитв</span>
                  <button
                    onClick={() => setShowRatesModal(true)}
                    className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-white/40 transition-colors hover:text-white"
                  >
                    <Info className="h-3 w-3" />
                    Шансы и детали
                  </button>
                </div>
                <div className="flex items-center justify-between px-1 font-mono">
                  <span className="flex items-center gap-1.5 text-white/50">
                    <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                    До гаранта <span className="font-bold text-yellow-400">★ S-ранга</span>:
                  </span>
                  <span className="font-black text-yellow-400">{80 - pity} / 80</span>
                </div>
                <div className="flex items-center justify-between px-1 font-mono">
                  <span className="flex items-center gap-1.5 text-white/50">
                    <span className="inline-block h-2 w-2 rounded-full bg-purple-400" />
                    До гаранта <span className="font-bold text-purple-400">★ A-ранга</span>:
                  </span>
                  <span className="font-black text-purple-400">{10 - pityA} / 10</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/5 px-1 pt-2.5">
                  <span className="text-white/50">Текущий статус баннерного гаранта:</span>
                  <span className="rounded border border-emerald-500/30 bg-emerald-950 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Гарантирован (100%)
                  </span>
                </div>
                <p className="px-1 text-[10px] leading-relaxed text-white/35">
                  Базовые шансы: S — 5%, A — 20%, B — 75%. Гарант S действует не позднее 80-й молитвы, A — не позднее 10-й. A- и B-отголоски выбираются случайно из общего пула.
                </p>
              </div>

              <div className="flex w-full max-w-lg flex-col justify-center gap-6 sm:flex-row">
                <button
                  onClick={() => pull(1)}
                  disabled={profile.gems < costPerPull}
                  className="flex-1 rounded-2xl bg-slate-100 py-4 font-bold text-black shadow-xl transition hover:scale-105 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="mb-1 block uppercase tracking-widest">1 Молитва</span>
                  <span className="flex items-center justify-center gap-1 text-sm font-mono opacity-80">
                    <Gem className="h-3 w-3 text-pink-600" /> {costPerPull}
                  </span>
                </button>
                <button
                  onClick={() => pull(10)}
                  disabled={profile.gems < costPerPull * 10}
                  className="flex-1 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 py-4 font-bold text-white shadow-[0_0_20px_rgba(217,70,239,0.5)] transition hover:scale-105 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span className="mb-1 block uppercase tracking-widest">10 Молитв</span>
                  <span className="flex items-center justify-center gap-1 text-sm font-mono opacity-90">
                    <Gem className="h-3 w-3" /> {costPerPull * 10}
                  </span>
                </button>
              </div>
            </div>
          </main>
        </>
      )}

      <AnimatePresence>
        {pullStage === 'ANIMATING' && (
          <CosmicComet
            theme={topRarity === 'S' ? 'GOLD' : topRarity === 'A' ? 'PURPLE' : 'BLUE'}
            isMulti={results.length > 1}
            subtitle={
              results.length > 1
                ? `Молитва × 10 • ${topRarity}-ОТГОЛОСОК!`
                : `${topRarity}-ОТГОЛОСОК!`
            }
            onImpact={() => setPullStage('REVEALING')}
            onSkip={() => setPullStage('REVEALING')}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {pullStage === 'REVEALING' && results[revealIndex] && (
          <motion.div
            key={`echo-reveal-${revealIndex}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-40 flex cursor-pointer flex-col items-center justify-start overflow-y-auto bg-[#0a0a0a] p-6 pb-12 pt-16 md:justify-center"
            onClick={advanceReveal}
          >
            {revealResult && (
              <div className={`pointer-events-none absolute inset-0 ${
                revealResult.rarity === 'S'
                  ? 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(234,179,8,0.2)_0%,rgba(234,179,8,0.08)_32%,transparent_68%)]'
                  : revealResult.rarity === 'A'
                    ? 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(168,85,247,0.2)_0%,rgba(168,85,247,0.08)_32%,transparent_68%)]'
                    : 'bg-[radial-gradient(ellipse_at_50%_20%,rgba(56,189,248,0.18)_0%,rgba(56,189,248,0.06)_32%,transparent_68%)]'
              }`} />
            )}
            <button
              onClick={(event) => {
                event.stopPropagation();
                showSummary();
              }}
              className="absolute right-4 top-4 z-50 flex items-center gap-1 text-xs font-bold uppercase text-white/50 transition hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Пропустить всё
            </button>

            <div className="relative">
              <h2 className="relative z-10 mb-2 text-center text-4xl font-black uppercase italic tracking-tighter text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] md:text-6xl">
                {revealTemplate.name}
              </h2>
              <div className="relative z-10 mb-6 flex justify-center gap-1">
                {Array.from({ length: rarityStars[revealResult.rarity] }, (_, index) => (
                  <Star key={index} className={`h-6 w-6 fill-current ${rarityStyles[revealResult.rarity].text}`} />
                ))}
              </div>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="relative mb-6 h-[min(44dvh,480px)] aspect-[3/4] max-w-[80vw] overflow-hidden rounded-3xl border border-white/5 bg-[#111111]/10 shadow-[0_0_40px_rgba(0,0,0,0.8)]"
            >
              <img
                src={revealTemplate.image}
                className="h-full w-full select-none object-cover"
                alt={revealTemplate.name}
                referrerPolicy="no-referrer"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-60" />
            </motion.div>
            {results[revealIndex].isNew ? (
              <div className="relative z-10 mt-2 flex items-center gap-2 rounded-full border border-yellow-500/50 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 px-6 py-2 text-sm font-bold uppercase tracking-widest text-yellow-300 shadow-lg">
                <Sparkles className="h-4 w-4" />
                Новый Отголосок получен!
              </div>
            ) : (
              <div className="relative z-10 mt-2 rounded-xl border border-white/10 bg-[#1a1a1a] px-4 py-1.5 font-mono text-sm text-white/80 shadow-md">
                R{results[revealIndex].resonance}
              </div>
            )}

            <div className="pointer-events-none mt-6 text-[10px] font-bold uppercase tracking-widest text-white/35">
              {revealIndex + 1} / {results.length} • Нажмите, чтобы продолжить
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {pullStage === 'SUMMARY' && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-0 z-40 flex flex-col overflow-y-auto bg-[#0a0a0a] p-4 sm:p-8"
          >
            <h2 className="mb-8 mt-4 text-center text-2xl font-black uppercase tracking-widest text-white sm:text-4xl">
              Результат
            </h2>
            <div className="mx-auto flex w-full max-w-4xl flex-wrap justify-center gap-4">
              {results.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className={`relative flex w-32 flex-col items-center gap-2 overflow-hidden rounded-2xl border bg-[#111111] p-2 text-center ${rarityStyles[result.rarity].border}`}
                >
                  <img
                    src={ECHO_TEMPLATES[result.templateId].image}
                    alt={ECHO_TEMPLATES[result.templateId].name}
                    className="aspect-[3/4] w-full rounded-xl object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex gap-0.5">
                    {Array.from({ length: rarityStars[result.rarity] }, (_, starIndex) => (
                      <Star key={starIndex} className={`h-3 w-3 fill-current ${rarityStyles[result.rarity].text}`} />
                    ))}
                  </div>
                  <div className="flex min-h-8 items-center justify-center text-sm font-bold leading-tight">
                    {ECHO_TEMPLATES[result.templateId].name}
                  </div>
                  {result.isNew ? (
                    <div className="w-full rounded-full bg-yellow-500 px-2 py-0.5 text-center text-[10px] font-black uppercase text-black">
                      Новый
                    </div>
                  ) : (
                    <div className="w-full rounded-full bg-white/10 px-2 py-0.5 text-center font-mono text-[10px] text-white/70">
                      R{result.resonance}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
            <div className="mt-auto flex justify-center pb-4 pt-8">
              <button
                onClick={finishPull}
                className="rounded-2xl bg-white px-12 py-4 font-black uppercase tracking-widest text-black shadow-xl transition-transform hover:bg-gray-200 active:scale-95"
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
            className="absolute inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          >
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowRatesModal(false)} />
            <motion.div
              initial={{ y: 50, scale: 0.95 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 20, scale: 0.95 }}
              className="relative flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0f0f13] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 bg-black/40 p-5">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-purple-400" />
                  <h2 className="text-xl font-bold uppercase tracking-widest text-white">Детали молитвы</h2>
                </div>
                <button onClick={() => setShowRatesModal(false)} className="rounded-xl p-2 transition hover:bg-white/10" aria-label="Закрыть">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="custom-scrollbar flex flex-col gap-8 overflow-y-auto p-6 text-sm text-white/80">
                <section>
                  <h3 className="mb-4 flex items-center gap-2 text-lg font-bold uppercase tracking-wider text-white">
                    <Star className="h-4 w-4 fill-current text-yellow-400" />
                    Базовые шансы
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="flex flex-col gap-1 rounded-2xl border border-yellow-500/30 bg-[#1a1a24] p-4">
                      <span className="text-lg font-black text-yellow-400">5★ (S-ранг)</span>
                      <span className="font-mono text-xl text-white/90">5.0%</span>
                      <span className="mt-1 text-xs text-white/50">Гарант на 80-й молитве</span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-2xl border border-purple-500/30 bg-[#1a1a24] p-4">
                      <span className="text-lg font-black text-purple-400">4★ (A-ранг)</span>
                      <span className="font-mono text-xl text-white/90">20.0%</span>
                      <span className="mt-1 text-xs text-white/50">Гарант на 10-й молитве</span>
                    </div>
                    <div className="flex flex-col gap-1 rounded-2xl border border-blue-500/30 bg-[#1a1a24] p-4">
                      <span className="text-lg font-black text-blue-400">3★ (B-ранг)</span>
                      <span className="font-mono text-xl text-white/90">75.0%</span>
                      <span className="mt-1 text-xs text-white/50">Случайный Отголосок из общего пула</span>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <h3 className="mb-3 text-md font-bold uppercase tracking-wider text-white">
                    Правила баннера «{template.name}»
                  </h3>
                  <ul className="list-inside list-disc space-y-2 text-white/70">
                    <li>
                      При выпадении S-ранга гарантированно выдаётся Отголосок выбранного баннера — <strong>{template.name}</strong>.
                    </li>
                    <li>Счётчик S-ранга общий для всех баннеров и гарантирует S-Отголосок не позднее 80-й молитвы.</li>
                    <li>A-Отголосок гарантирован не позднее 10-й молитвы. A- и B-ранги выбираются случайно из своего общего пула.</li>
                  </ul>
                </section>

                {(['S', 'A', 'B'] as const).map(rarity => {
                  const echoes = Object.values(ECHO_TEMPLATES).filter(echo => echo.rarity === rarity);
                  const sectionStyle = rarity === 'S'
                    ? { title: 'Список 5★ Отголосков (S-ранг)', text: 'text-yellow-300', chip: 'bg-yellow-500/20 border-yellow-500/40 text-yellow-300', badge: 'Повышен шанс' }
                    : rarity === 'A'
                      ? { title: 'Список 4★ Отголосков (A-ранг)', text: 'text-purple-300', chip: 'bg-purple-500/20 border-purple-500/40 text-purple-300', badge: '' }
                      : { title: 'Список 3★ Отголосков (B-ранг)', text: 'text-blue-300', chip: 'bg-white/5 border-white/10 text-white/80', badge: '' };
                  return (
                    <section key={rarity}>
                      <h3 className={`mb-4 text-md font-bold uppercase tracking-wider ${sectionStyle.text}`}>
                        {sectionStyle.title}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {echoes.map(echo => {
                          const isFeatured = rarity === 'S' && echo.id === selectedBannerId;
                          return (
                            <div
                              key={echo.id}
                              className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${isFeatured ? sectionStyle.chip : 'border-white/10 bg-white/5 text-white/80'}`}
                            >
                              <span>{echo.name}</span>
                              {isFeatured && (
                                <span className="ml-1 rounded bg-yellow-500/30 px-1.5 py-0.5 text-[10px] uppercase">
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
