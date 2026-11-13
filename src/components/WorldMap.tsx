import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Map, 
  MapPin,
  Lock, 
  Gift, 
  ShieldAlert, 
  CheckCircle, 
  Award,
  Globe
} from 'lucide-react';
import { STORY_CHAPTERS } from '../data';
import { PlayerProfile, StoryStage } from '../types';
import { cn } from '../lib/utils';
import { STORY_MAP_LOCATIONS, WorldDimensionId, WorldMapLocation } from '../data/worldMapPoints';

interface Props {
  profile: PlayerProfile;
  updateProfile: (updater: (p: PlayerProfile) => PlayerProfile) => void;
  setRoute: (r: any) => void;
  onBack: () => void;
}

type MapRegion = WorldMapLocation & {
  unlockLabel: string;
  chests: WorldMapLocation['chest'][];
};

const REGIONS: MapRegion[] = STORY_MAP_LOCATIONS.map(location => ({
  ...location,
  unlockLabel: location.requiresStageId
    ? `Завершите этап «${STORY_CHAPTERS.flatMap(chapter => chapter.stages).find(stage => stage.id === location.requiresStageId)?.name || 'предыдущая сюжетная точка'}»`
    : 'Доступно с началом главы',
  chests: [location.chest]
}));

export default function WorldMap({ profile, updateProfile, setRoute, onBack }: Props) {
  const [activeDimension, setActiveDimension] = useState<WorldDimensionId>('different_dimension');
  const [selectedRegion, setSelectedRegion] = useState<MapRegion | null>(REGIONS[0]);
  const [claimSuccessMsg, setClaimSuccessMsg] = useState<string | null>(null);

  const completedStages = profile.storyProgress?.completedStages || [];
  const activeLocations = REGIONS.filter(region => region.dimensionId === activeDimension);
  const routePath = activeLocations.reduce((path, region, index) => {
    const x = region.coords.x * 10;
    const y = region.coords.y * 8;
    if (index === 0) return `M ${x} ${y}`;
    const previous = activeLocations[index - 1];
    const previousX = previous.coords.x * 10;
    const previousY = previous.coords.y * 8;
    return `${path} Q ${previousX} ${previousY} ${(previousX + x) / 2} ${(previousY + y) / 2}`;
  }, '');
  const lastLocation = activeLocations[activeLocations.length - 1];
  const completeRoutePath = lastLocation
    ? `${routePath} L ${lastLocation.coords.x * 10} ${lastLocation.coords.y * 8}`
    : routePath;
  const dimensionLabels: Record<WorldDimensionId, string> = {
    different_dimension: 'Different Dimension',
    eidolia: 'Эйдолия'
  };

  const isRegionUnlocked = (region: MapRegion) => {
    const unlockedChapters = profile.storyProgress?.unlockedChapters || ['chap1'];
    const chapterUnlocked = region.chapterId === 'chap1' || unlockedChapters.includes(region.chapterId);
    return chapterUnlocked && (!region.requiresStageId || completedStages.includes(region.requiresStageId));
  };

  const getChestsClaimed = () => profile.mapState?.claimedChests || [];
  const getAnomaliesCompleted = () => profile.mapState?.completedAnomalies || [];

  const claimChest = (_regionId: string, chest: MapRegion['chests'][number]) => {
    const claimed = getChestsClaimed();
    if (claimed.includes(chest.id)) return;

    if (profile.resin < chest.cost) {
      alert("Недостаточно смолы для разблокировки сундука!");
      return;
    }

    updateProfile(p => {
      const currentClaimed = p.mapState?.claimedChests || [];
      const currentCompleted = p.mapState?.completedAnomalies || [];
      const currentUnlocked = p.mapState?.unlockedRegions || [];

      return {
        ...p,
        gems: p.gems + chest.gems,
        gold: p.gold + chest.gold,
        resin: p.resin - chest.cost,
        mapState: {
          claimedChests: [...currentClaimed, chest.id],
          completedAnomalies: currentCompleted,
          unlockedRegions: currentUnlocked
        }
      };
    });

    setClaimSuccessMsg(`Ресурс получен!\n💎 +${chest.gems} Кристаллов\n🪙 +${chest.gold} Золота`);
    setTimeout(() => setClaimSuccessMsg(null), 3000);
  };

  const startAnomalyBattle = (region: MapRegion) => {
    const stage: StoryStage = {
      id: region.anomaly.id,
      name: region.anomaly.name,
      description: `Аномалия Измерения: ${region.anomaly.disorder}`,
      type: 'BATTLE',
      level: region.anomaly.level,
      enemyBlueprintIds: region.anomaly.enemies,
      reward: {
        gems: region.anomaly.reward.gems,
        gold: region.anomaly.reward.gold,
        exp: region.anomaly.reward.exp
      }
    };

    setRoute({ type: 'STORY_STAGE', stage, chapterId: region.chapterId });
  };

  // Stats
  const unlockedCount = activeLocations.filter(isRegionUnlocked).length;
  const totalChests = activeLocations.reduce((sum, r) => sum + r.chests.length, 0);
  const claimedChestsCount = activeLocations.reduce((sum, r) => {
    return sum + r.chests.filter(c => getChestsClaimed().includes(c.id)).length;
  }, 0);
  const completedAnomaliesCount = activeLocations.reduce((sum, r) => {
    return sum + (getAnomaliesCompleted().includes(r.anomaly.id) ? 1 : 0);
  }, 0);
  const switchDimension = (dimensionId: WorldDimensionId) => {
    setActiveDimension(dimensionId);
    setSelectedRegion(REGIONS.find(region => region.dimensionId === dimensionId) || null);
  };

  return (
    <div className="w-full max-w-6xl h-[95dvh] md:h-[85vh] bg-[#0a0a0a] rounded-3xl border border-white/5 shadow-2xl flex flex-col overflow-hidden relative text-white/90 font-sans">
      
      {/* Background Cyber Stars Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-white/5 flex flex-wrap items-center justify-between gap-3 bg-[#111111]/40 relative z-20 shrink-0">
        <div className="flex items-center gap-3">
          <Globe className="w-7 h-7 text-indigo-400 animate-spin-slow" />
          <div>
            <h2 className="text-xl sm:text-2xl font-black italic tracking-tighter text-white uppercase flex items-center gap-2">
              Карта мира
            </h2>
            <div className="flex items-center gap-2 mt-0.5 text-[9px] sm:text-[10px] font-mono text-white/50 uppercase tracking-widest leading-none">
              <span>Точки: {unlockedCount}/{activeLocations.length}</span>
              <span className="text-white/30">|</span>
              <span>Сундуки: {claimedChestsCount}/{totalChests}</span>
              <span className="text-white/30">|</span>
              <span>Аномалии: {completedAnomaliesCount}/{activeLocations.length}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-1 justify-center gap-2">
          {(['different_dimension', 'eidolia'] as const).map(dimensionId => (
            <button
              key={dimensionId}
              onClick={() => switchDimension(dimensionId)}
              className={cn(
                'rounded-xl border px-3 py-2 text-[10px] sm:text-xs font-black uppercase tracking-wide transition-colors',
                activeDimension === dimensionId
                  ? 'border-indigo-400/60 bg-indigo-500/20 text-white'
                  : 'border-white/10 bg-[#0a0a0a] text-white/45 hover:text-white/80'
              )}
            >
              {dimensionLabels[dimensionId]}
            </button>
          ))}
        </div>
        <button 
          onClick={onBack}
          className="px-4 py-2 sm:px-6 bg-[#1a1a1a] hover:bg-white/10 border border-white/10 text-white font-bold rounded-2xl transition-all active:scale-95 text-xs uppercase tracking-wider"
        >
          Назад
        </button>
      </div>

      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative z-10">
        
        {/* Main Canvas Area */}
        <div className="flex-1 min-h-[40vh] md:min-h-0 relative bg-[#0a0a0a]/40 overflow-hidden border-b-2 md:border-b-0 md:border-r border-white/5 flex items-center justify-center">
          
          {/* Illustrated terrain and route */}
          <div className="absolute w-full h-full inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_48%_45%,rgba(53,76,73,0.28),transparent_68%)]">
            <svg viewBox="0 0 1000 800" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none w-full h-full z-0">
              <defs>
                <linearGradient id="terrainFill" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor={activeDimension === 'eidolia' ? '#164e63' : '#36533d'} stopOpacity="0.36" />
                  <stop offset="100%" stopColor={activeDimension === 'eidolia' ? '#312e81' : '#713f12'} stopOpacity="0.2" />
                </linearGradient>
                <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#a5b4fc" stopOpacity="0.65" />
                </linearGradient>
                <pattern id="mapGrain" width="36" height="36" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="3" r="1" fill="#d6d3d1" fillOpacity="0.12" />
                  <circle cx="21" cy="17" r="0.7" fill="#d6d3d1" fillOpacity="0.1" />
                </pattern>
              </defs>
              <path
                d="M 141 104 C 248 62, 348 101, 421 83 C 519 59, 619 91, 718 80 C 815 69, 906 137, 925 218 C 951 310, 907 376, 930 465 C 954 560, 876 666, 778 697 C 690 726, 613 696, 520 720 C 423 746, 327 708, 239 724 C 147 740, 78 660, 72 565 C 66 479, 104 408, 76 329 C 49 252, 67 146, 141 104 Z"
                fill="url(#terrainFill)"
                stroke={activeDimension === 'eidolia' ? '#67e8f9' : '#a3e635'}
                strokeOpacity="0.16"
                strokeWidth="2"
              />
              <path d="M 141 104 C 248 62, 348 101, 421 83 C 519 59, 619 91, 718 80 C 815 69, 906 137, 925 218 C 951 310, 907 376, 930 465 C 954 560, 876 666, 778 697 C 690 726, 613 696, 520 720 C 423 746, 327 708, 239 724 C 147 740, 78 660, 72 565 C 66 479, 104 408, 76 329 C 49 252, 67 146, 141 104 Z" fill="url(#mapGrain)" />
              <g fill="none" stroke={activeDimension === 'eidolia' ? '#a5f3fc' : '#d9f99d'} strokeOpacity="0.13" strokeWidth="1.5">
                <path d="M 120 181 C 233 116, 332 174, 433 137 S 642 148, 752 129 S 889 193, 876 259 S 914 367, 864 430 S 899 565, 794 630 S 608 627, 503 658 S 311 642, 208 669 S 110 579, 122 493 S 85 371, 112 304 S 85 220, 120 181 Z" />
                <path d="M 166 221 C 257 167, 344 213, 441 180 S 634 188, 741 168 S 847 218, 835 276 S 875 369, 827 425 S 857 548, 776 591 S 610 591, 509 619 S 325 604, 230 631 S 151 557, 163 484 S 128 375, 151 313 S 134 253, 166 221 Z" />
                <path d="M 220 269 C 296 222, 365 258, 453 230 S 627 234, 719 211 S 801 253, 789 300 S 829 372, 780 419 S 813 520, 744 555 S 608 551, 515 581 S 350 571, 266 593 S 202 531, 208 472 S 178 384, 198 331 S 194 291, 220 269 Z" />
                <path d="M 342 312 C 402 279, 458 304, 515 288 S 639 285, 689 278 S 748 301, 739 337 S 765 382, 733 421 S 746 475, 691 501 S 600 492, 531 520 S 403 506, 343 526 S 285 485, 299 442 S 272 382, 306 354 S 321 326, 342 312 Z" />
              </g>
              <path d="M 99 602 C 221 556, 208 453, 345 458 C 441 461, 440 351, 561 362 C 687 374, 642 282, 810 214 C 866 192, 861 153, 889 129" fill="none" stroke="#38bdf8" strokeOpacity="0.16" strokeWidth="13" strokeLinecap="round" />
              <path d="M 99 602 C 221 556, 208 453, 345 458 C 441 461, 440 351, 561 362 C 687 374, 642 282, 810 214 C 866 192, 861 153, 889 129" fill="none" stroke="#7dd3fc" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 8" />
              <path d={completeRoutePath} fill="none" stroke="#050807" strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d={completeRoutePath} fill="none" stroke="url(#routeGlow)" strokeOpacity="0.82" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 8" />
              <path d="M 156 332 l 15 -23 l 15 23 z M 179 332 l 15 -31 l 20 31 z M 775 520 l 14 -22 l 14 22 z M 800 520 l 19 -29 l 19 29 z" fill="#c4b5fd" fillOpacity="0.11" stroke="#c4b5fd" strokeOpacity="0.16" />
              <rect x="786" y="249" width="24" height="18" rx="3" fill="#a5f3fc" fillOpacity="0.1" stroke="#a5f3fc" strokeOpacity="0.24" transform="rotate(-12 798 258)" />
              <rect x="798" y="246" width="24" height="18" rx="3" fill="#a5f3fc" fillOpacity="0.07" stroke="#a5f3fc" strokeOpacity="0.18" transform="rotate(-12 810 255)" />
            </svg>

            {/* Region Interactive Circle Nodes */}
            {activeLocations.map((region, index) => {
              const unlocked = isRegionUnlocked(region);
              const selected = selectedRegion?.id === region.id;
              
              return (
                <button
                  key={region.id}
                  onClick={() => setSelectedRegion(region)}
                  style={{ left: `${region.coords.x}%`, top: `${region.coords.y}%` }}
                  className={cn(
                    "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-all duration-350 active:scale-95",
                    unlocked ? "cursor-pointer" : "cursor-not-allowed"
                  )}
                >
                  <div className="relative">
                    {/* Pulsing Outer Aura */}
                    {unlocked && (
                      <div className={cn(
                        "absolute -inset-3 rounded-full blur-md opacity-40 group-hover:opacity-100 transition-opacity animate-pulse-slow duration-1000 bg-indigo-400/20"
                      )} />
                    )}

                    {/* Ring Border */}
                    <div className={cn(
                      "w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 flex items-center justify-center relative shadow-lg transition-transform group-hover:scale-110",
                      selected ? "border-amber-400 bg-[#111111] shadow-amber-500/20" :
                      unlocked 
                        ? "border-white/10 bg-[#111111] hover:border-indigo-400" 
                        : "border-white/5 bg-[#0a0a0a] opacity-60"
                    )}>
                      {unlocked ? (
                        <MapPin className={cn("w-6 h-6 sm:w-7 sm:h-7 drop-shadow-[0_3px_4px_rgba(0,0,0,0.7)]", selected ? "text-amber-300" : "text-indigo-200")} />
                      ) : (
                        <Lock className="w-5 h-5 text-white/30" />
                      )}

                      {/* Spark indicator for unfinished Anomaly */}
                      {unlocked && !getAnomaliesCompleted().includes(region.anomaly.id) && (
                        <div className="absolute -top-1 -right-1 z-10 w-3.5 h-3.5 bg-red-500 rounded-full border border-black animate-ping" />
                      )}
                    </div>
                    <span className="absolute -bottom-1 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full border border-indigo-300/30 bg-[#111111] px-1 text-[9px] font-black text-indigo-200">
                      {index + 1}
                    </span>
                  </div>

                  {/* Region Information Bubble */}
                  <div className={cn(
                    "mt-2.5 px-1.5 py-1 bg-[#111111]/90 backdrop-blur-md rounded-xl border text-center transition-colors shadow-xl",
                    selected ? "border-amber-500/50 text-white" : "border-white/5 text-white/50 group-hover:text-white"
                  )}>
                    <div className="text-[8px] sm:text-[9px] font-black leading-tight max-w-[70px] uppercase tracking-tighter">{region.name}</div>
                    {!unlocked && (
                      <div className="text-[7px] text-red-500/80 font-mono font-extrabold uppercase mt-0.5">Закрыто</div>
                    )}
                    <div className="mt-1 flex justify-center gap-1">
                      <Gift className={cn('h-3 w-3', getChestsClaimed().includes(region.chest.id) ? 'text-emerald-400' : 'text-amber-400')} />
                      <ShieldAlert className={cn('h-3 w-3', getAnomaliesCompleted().includes(region.anomaly.id) ? 'text-emerald-400' : 'text-rose-400')} />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

        </div>

        {/* Info Sidebar Section */}
        <div className="w-full md:w-2/5 shrink-0 bg-[#111111]/40 p-5 overflow-y-auto max-h-[50vh] md:max-h-none flex flex-col relative z-20">
          <AnimatePresence mode="wait">
            {selectedRegion ? (
              <motion.div
                key={selectedRegion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col gap-5 h-full"
              >
                {/* Visual Banner */}
                <div className="p-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-[#111111]/70 to-indigo-950/30 shadow-inner text-left relative overflow-hidden">
                   <div className="relative z-10">
                     <span className="text-[9px] font-black uppercase tracking-widest bg-black/60 px-2 py-0.5 rounded border border-white/5">{dimensionLabels[activeDimension]}</span>
                     <h3 className="text-3xl font-black italic tracking-tighter text-white uppercase mt-2">{selectedRegion.name}</h3>
                     <p className="text-sm text-white/70 font-medium leading-relaxed mt-1">{selectedRegion.description}</p>
                     <p className="mt-3 text-[10px] font-mono uppercase tracking-wide text-white/45">{selectedRegion.storyRange} сюжета</p>
                   </div>
                   <Map className="absolute -right-8 -bottom-8 w-32 h-32 opacity-5 pointer-events-none transform rotate-12" />
                </div>

                {isRegionUnlocked(selectedRegion) ? (
                  <div className="space-y-5">
                    {/* Treasure Chests Panel */}
                    <div>
                      <h4 className="text-[11px] font-black uppercase text-white/40 tracking-widest mb-2.5">Сокровище точки</h4>
                      <div className="grid grid-cols-1 gap-2.5">
                        {selectedRegion.chests.map(chest => {
                          const claimed = getChestsClaimed().includes(chest.id);
                          return (
                            <div 
                              key={chest.id}
                              className={cn(
                                "p-3 bg-[#0a0a0a] rounded-2xl border transition-all flex justify-between items-center",
                                claimed ? "border-white/5 opacity-60" : "border-white/5"
                              )}
                            >
                              <div className="min-w-0 pr-4">
                                <span className={cn("font-bold text-sm block truncate", claimed ? "text-white/40 line-through" : "text-white/90")}>{chest.name}</span>
                                <div className="flex items-center gap-1.5 text-[9px] font-mono text-white/50 mt-0.5">
                                  <span>Награда:</span>
                                  <span className="text-pink-400 font-black">+{chest.gems} 💎</span>
                                  <span className="text-yellow-400 font-black">+{chest.gold} G</span>
                                  {chest.cost > 0 && <span className="text-blue-400 font-bold">({chest.cost} смолы)</span>}
                                </div>
                              </div>
                              <button
                                disabled={claimed}
                                onClick={() => claimChest(selectedRegion.id, chest)}
                                className={cn(
                                  "px-3 py-1.5 rounded-xl font-mono font-bold text-[10px] uppercase shrink-0 transition-all",
                                  claimed 
                                    ? "bg-[#111111] text-white/40 border border-white/5" 
                                    : "bg-amber-600 hover:bg-amber-500 text-black hover:scale-105 active:scale-95"
                                )}
                              >
                                {claimed ? "Собрано" : "Открыть"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Regional Anomaly Panel (Daily Fight) */}
                    <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl">
                       <div className="flex justify-between items-center mb-2.5">
                          <h4 className="text-[11px] font-black uppercase text-indigo-400 tracking-widest flex items-center gap-1.5">
                            <ShieldAlert className="w-4 h-4 text-indigo-400 animate-pulse" /> Сигнатура аномалии
                          </h4>
                          {getAnomaliesCompleted().includes(selectedRegion.anomaly.id) && (
                            <span className="flex items-center gap-1.5 text-xs text-green-400 font-black font-mono">
                              <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Зачищено
                            </span>
                          )}
                       </div>

                       <h5 className="font-extrabold text-base text-white">{selectedRegion.anomaly.name}</h5>
                       <p className="text-xs text-white/50 leading-relaxed mt-1 font-mono">
                         <span className="text-indigo-300 font-bold">Эффект аномалии: </span>{selectedRegion.anomaly.disorder}
                       </p>

                       <div className="flex flex-wrap gap-2 items-center my-3">
                          <span className="text-[10px] font-bold text-white/40 font-mono uppercase tracking-wider">Группа врагов ({selectedRegion.anomaly.level} lvl):</span>
                          <div className="flex gap-1.5">
                             {selectedRegion.anomaly.enemyIcons.map((ic, index) => (
                               <span key={index} className="w-7 h-7 bg-[#111111] border border-white/5 rounded-xl flex items-center justify-center text-sm shadow-md" title={selectedRegion.anomaly.enemies[index]}>
                                 {ic}
                               </span>
                             ))}
                          </div>
                       </div>

                       <div className="flex items-end justify-between pt-2 border-t border-indigo-500/10">
                          <div className="text-[9px] font-mono text-white/50 space-y-0.5">
                             <div className="text-pink-400 font-black flex items-center gap-0.5">+ {selectedRegion.anomaly.reward.gems} 💎</div>
                             <div className="text-yellow-400 font-black">+ {selectedRegion.anomaly.reward.gold} G</div>
                             <div className="text-green-400 font-bold">+ {selectedRegion.anomaly.reward.exp} EXP</div>
                          </div>
                          
                          <button
                            disabled={getAnomaliesCompleted().includes(selectedRegion.anomaly.id)}
                            onClick={() => startAnomalyBattle(selectedRegion)}
                            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 disabled:from-emerald-800 disabled:to-emerald-900 disabled:text-emerald-200 disabled:cursor-not-allowed text-white font-extrabold text-xs uppercase rounded-2xl tracking-wider shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 disabled:hover:scale-100 transition-all"
                          >
                             {getAnomaliesCompleted().includes(selectedRegion.anomaly.id) ? 'Зачищено' : 'Войти в аномалию'}
                          </button>
                       </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#0a0a0a]/60 rounded-3xl border border-white/5 border-dashed">
                    <Lock className="w-12 h-12 text-white/20 mb-3 animate-bounce" />
                    <h4 className="font-bold text-white/40 uppercase text-xs tracking-wider">Сектор заблокирован</h4>
                    <p className="text-xs text-white/40 font-mono mt-1 px-4 leading-relaxed">
                      {selectedRegion.unlockLabel}
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/30">
                <Globe className="w-16 h-16 mb-4 opacity-10 animate-pulse-slow" />
                <p className="font-mono uppercase tracking-widest text-xs">Выберите регион на карте</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Claim Chest Success Alert Modal */}
      <AnimatePresence>
        {claimSuccessMsg && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm pointer-events-none"
          >
            <div className="bg-[#111111] border-2 border-amber-500 p-6 rounded-3xl text-center shadow-[0_0_30px_rgba(245,158,11,0.3)] max-w-sm">
               <Award className="w-12 h-12 text-amber-500 mx-auto mb-3 animate-bounce" />
               <h3 className="text-lg font-black uppercase text-amber-400 tracking-tight">Ларь открыт!</h3>
               <p className="text-sm text-white/70 font-mono mt-2 whitespace-pre-wrap leading-relaxed">{claimSuccessMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
