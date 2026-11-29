import React, { useRef, useState } from 'react';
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
  const [eidoliaHalf, setEidoliaHalf] = useState<'west' | 'east'>('west');
  const [selectedRegion, setSelectedRegion] = useState<MapRegion | null>(REGIONS[0]);
  const [claimSuccessMsg, setClaimSuccessMsg] = useState<string | null>(null);
  const [isDraggingMap, setIsDraggingMap] = useState(false);

  const mapScrollRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false
  });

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
      alert('Недостаточно смолы для разблокировки сундука!');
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

  const oldEidoliaCount = activeLocations.filter(r => r.eidoliaSector === 'old_eidolia' && isRegionUnlocked(r)).length;
  const oldEidoliaTotal = activeLocations.filter(r => r.eidoliaSector === 'old_eidolia').length;
  const centralCityCount = activeLocations.filter(r => r.eidoliaSector === 'central_city' && isRegionUnlocked(r)).length;
  const centralCityTotal = activeLocations.filter(r => r.eidoliaSector === 'central_city').length;

  const switchDimension = (dimensionId: WorldDimensionId) => {
    setActiveDimension(dimensionId);
    setEidoliaHalf('west');
    setSelectedRegion(REGIONS.find(region => region.dimensionId === dimensionId) || null);
    if (mapScrollRef.current) {
      mapScrollRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const scrollEidoliaSector = (sector: 'west' | 'east') => {
    setEidoliaHalf(sector);
    const el = mapScrollRef.current;
    if (!el) return;
    el.scrollTo({
      left: sector === 'west' ? 0 : Math.max(0, el.scrollWidth - el.clientWidth),
      behavior: 'smooth'
    });
  };

  const handleMapScroll = () => {
    if (activeDimension !== 'eidolia') return;
    const el = mapScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollWidth - el.clientWidth);
    setEidoliaHalf(el.scrollLeft > maxScroll * 0.45 ? 'east' : 'west');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activeDimension !== 'eidolia' || e.pointerType !== 'mouse') return;
    const el = mapScrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || e.pointerType !== 'mouse') return;
    const el = mapScrollRef.current;
    if (!el) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
      setIsDraggingMap(true);
    }
    if (dragStateRef.current.moved) {
      el.scrollLeft = dragStateRef.current.scrollLeft - dx;
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    setTimeout(() => {
      dragStateRef.current.moved = false;
      setIsDraggingMap(false);
    }, 0);
  };

  const handleSelectRegion = (region: MapRegion) => {
    if (dragStateRef.current.moved) return;
    setSelectedRegion(region);
  };

  return (
    <div className="w-full max-w-6xl h-[94dvh] md:h-[86vh] md:max-h-[820px] bg-[#0a0a0a] rounded-3xl border border-white/10 shadow-2xl flex flex-col overflow-hidden relative text-white/90 font-sans">

      {/* Background Cyber Stars Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e1b4b_1px,transparent_1px)] [background-size:16px_16px] opacity-25 pointer-events-none" />

      {/* Header */}
      <div className="px-3.5 py-3 sm:px-5 sm:py-4 border-b border-white/5 flex flex-wrap items-center justify-between gap-2.5 bg-[#111111]/60 relative z-20 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Globe className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-400 animate-spin-slow shrink-0" />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black italic tracking-tighter text-white uppercase leading-none">
              Карта мира
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-1 text-[9px] sm:text-[10px] font-mono text-white/50 uppercase tracking-wider leading-none">
              <span>Точки: {unlockedCount}/{activeLocations.length}</span>
              <span className="text-white/25">|</span>
              <span>Сундуки: {claimedChestsCount}/{totalChests}</span>
              <span className="text-white/25">|</span>
              <span>Аномалии: {completedAnomaliesCount}/{activeLocations.length}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 order-3 sm:order-2 w-full sm:w-auto justify-center">
          {(['different_dimension', 'eidolia'] as const).map(dimensionId => (
            <button
              key={dimensionId}
              onClick={() => switchDimension(dimensionId)}
              className={cn(
                'flex-1 sm:flex-initial rounded-xl border px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs font-black uppercase tracking-wide transition-colors',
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
          className="order-2 sm:order-3 px-3.5 py-1.5 sm:px-5 sm:py-2 bg-[#1a1a1a] hover:bg-white/10 border border-white/10 text-white font-bold rounded-xl sm:rounded-2xl transition-all active:scale-95 text-[11px] sm:text-xs uppercase tracking-wider shrink-0"
        >
          Назад
        </button>
      </div>

      {/* Main Content: single smooth scroll on mobile, split columns on desktop */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-y-auto md:overflow-hidden map-scrollbar relative z-10">

        {/* Map Column */}
        <div className="w-full md:flex-1 md:min-w-0 flex flex-col shrink-0 md:shrink md:h-full border-b md:border-b-0 md:border-r border-white/5 bg-[#0a0a0a]/40">

          {/* Dedicated navigation bar above the divided Eidolia map (never overlaps nodes) */}
          {activeDimension === 'eidolia' && (
            <div className="shrink-0 px-3 sm:px-4 py-2 border-b border-white/5 bg-[#101015]/85 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => scrollEidoliaSector('west')}
                  className={cn(
                    'flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 rounded-xl text-[9px] sm:text-[11px] font-black uppercase tracking-wide border transition-all flex items-center justify-center gap-1.5',
                    eidoliaHalf === 'west'
                      ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                      : 'bg-[#0a0a0a] border-white/10 text-white/45 hover:text-white/80'
                  )}
                >
                  <span>Эйдолия (1–30)</span>
                  <span className="text-[9px] font-mono opacity-75">{oldEidoliaCount}/{oldEidoliaTotal}</span>
                </button>
                <button
                  type="button"
                  onClick={() => scrollEidoliaSector('east')}
                  className={cn(
                    'flex-1 sm:flex-initial px-2.5 sm:px-3 py-1.5 rounded-xl text-[9px] sm:text-[11px] font-black uppercase tracking-wide border transition-all flex items-center justify-center gap-1.5',
                    eidoliaHalf === 'east'
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-200'
                      : 'bg-[#0a0a0a] border-white/10 text-white/45 hover:text-white/80'
                  )}
                >
                  <span>Центр и Галерея (31–60)</span>
                  <span className="text-[9px] font-mono opacity-75">{centralCityCount}/{centralCityTotal}</span>
                </button>
              </div>
              <span className="hidden lg:inline text-[10px] font-mono text-white/35 uppercase tracking-wider">
                Тяните карту или выберите половину
              </span>
            </div>
          )}

          {/* Horizontal-only pan canvas for divided Eidolia, full-fit canvas for Different Dimension */}
          <div
            ref={mapScrollRef}
            onScroll={handleMapScroll}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={cn(
              'relative w-full h-[350px] sm:h-[400px] md:h-auto md:flex-1 select-none',
              activeDimension === 'eidolia'
                ? cn(
                    'overflow-x-auto overflow-y-hidden map-scrollbar',
                    isDraggingMap ? 'cursor-grabbing' : 'md:cursor-grab'
                  )
                : 'overflow-hidden'
            )}
          >
            <div
              className={cn(
                'relative h-full overflow-hidden bg-[radial-gradient(ellipse_at_48%_45%,rgba(53,76,73,0.28),transparent_68%)]',
                activeDimension === 'eidolia'
                  ? 'w-[200%] md:w-[175%]'
                  : 'w-full'
              )}
            >
              <svg viewBox="0 0 1000 800" preserveAspectRatio="none" className="absolute inset-0 pointer-events-none w-full h-full z-0">
                <defs>
                  <linearGradient id="terrainFill" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={activeDimension === 'eidolia' ? '#164e63' : '#36533d'} stopOpacity="0.36" />
                    <stop offset="50%" stopColor={activeDimension === 'eidolia' ? '#1e293b' : '#3f6212'} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={activeDimension === 'eidolia' ? '#4c0519' : '#713f12'} stopOpacity="0.24" />
                  </linearGradient>
                  <linearGradient id="routeGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.82" />
                    <stop offset="55%" stopColor="#a5b4fc" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#fb7185" stopOpacity="0.82" />
                  </linearGradient>
                  <pattern id="mapGrain" width="36" height="36" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="3" r="1" fill="#d6d3d1" fillOpacity="0.12" />
                    <circle cx="21" cy="17" r="0.7" fill="#d6d3d1" fillOpacity="0.1" />
                  </pattern>
                </defs>

                {activeDimension === 'eidolia' ? (
                  <>
                    {/* Expanded Twin-Wing Landmass for divided Eidolia */}
                    <path
                      d="M 62 96 C 172 62, 310 96, 435 84 C 482 79, 518 79, 565 84 C 695 96, 825 66, 936 112 C 974 190, 954 315, 968 430 C 982 555, 926 678, 822 710 C 712 742, 608 702, 500 714 C 392 702, 286 742, 176 710 C 78 680, 32 560, 44 430 C 56 305, 22 162, 62 96 Z"
                      fill="url(#terrainFill)"
                      stroke="#67e8f9"
                      strokeOpacity="0.18"
                      strokeWidth="2"
                    />
                    <path
                      d="M 62 96 C 172 62, 310 96, 435 84 C 482 79, 518 79, 565 84 C 695 96, 825 66, 936 112 C 974 190, 954 315, 968 430 C 982 555, 926 678, 822 710 C 712 742, 608 702, 500 714 C 392 702, 286 742, 176 710 C 78 680, 32 560, 44 430 C 56 305, 22 162, 62 96 Z"
                      fill="url(#mapGrain)"
                    />
                    <g fill="none" stroke="#a5f3fc" strokeOpacity="0.11" strokeWidth="1.5">
                      <path d="M 96 168 C 215 118, 345 156, 465 142 C 585 156, 745 118, 898 168 C 930 270, 920 420, 912 560 C 865 658, 725 662, 500 668 C 275 662, 135 658, 88 560 C 80 420, 70 270, 96 168 Z" />
                      <path d="M 142 228 C 245 186, 360 218, 472 204 C 595 218, 728 186, 854 228 C 882 315, 876 420, 868 518 C 824 596, 694 606, 500 612 C 306 606, 176 596, 132 518 C 124 420, 118 315, 142 228 Z" />
                    </g>
                    {/* Center Dividing Border between Old Eidolia & Central City */}
                    <g opacity="0.45">
                      <line x1="500" y1="68" x2="500" y2="735" stroke="#67e8f9" strokeWidth="1.5" strokeDasharray="6 8" />
                      <text x="250" y="48" textAnchor="middle" fill="#a5f3fc" fontSize="13" fontWeight="800" letterSpacing="3">
                        СТАРАЯ ЭЙДОЛИЯ · 1–30
                      </text>
                      <text x="750" y="48" textAnchor="middle" fill="#fda4af" fontSize="13" fontWeight="800" letterSpacing="3">
                        ЦЕНТРАЛЬНЫЙ ГОРОД И ГАЛЕРЕЯ · 31–60
                      </text>
                    </g>
                  </>
                ) : (
                  <>
                    <path
                      d="M 141 104 C 248 62, 348 101, 421 83 C 519 59, 619 91, 718 80 C 815 69, 906 137, 925 218 C 951 310, 907 376, 930 465 C 954 560, 876 666, 778 697 C 690 726, 613 696, 520 720 C 423 746, 327 708, 239 724 C 147 740, 78 660, 72 565 C 66 479, 104 408, 76 329 C 49 252, 67 146, 141 104 Z"
                      fill="url(#terrainFill)"
                      stroke="#a3e635"
                      strokeOpacity="0.16"
                      strokeWidth="2"
                    />
                    <path d="M 141 104 C 248 62, 348 101, 421 83 C 519 59, 619 91, 718 80 C 815 69, 906 137, 925 218 C 951 310, 907 376, 930 465 C 954 560, 876 666, 778 697 C 690 726, 613 696, 520 720 C 423 746, 327 708, 239 724 C 147 740, 78 660, 72 565 C 66 479, 104 408, 76 329 C 49 252, 67 146, 141 104 Z" fill="url(#mapGrain)" />
                    <g fill="none" stroke="#d9f99d" strokeOpacity="0.13" strokeWidth="1.5">
                      <path d="M 120 181 C 233 116, 332 174, 433 137 S 642 148, 752 129 S 889 193, 876 259 S 914 367, 864 430 S 899 565, 794 630 S 608 627, 503 658 S 311 642, 208 669 S 110 579, 122 493 S 85 371, 112 304 S 85 220, 120 181 Z" />
                      <path d="M 166 221 C 257 167, 344 213, 441 180 S 634 188, 741 168 S 847 218, 835 276 S 875 369, 827 425 S 857 548, 776 591 S 610 591, 509 619 S 325 604, 230 631 S 151 557, 163 484 S 128 375, 151 313 S 134 253, 166 221 Z" />
                      <path d="M 220 269 C 296 222, 365 258, 453 230 S 627 234, 719 211 S 801 253, 789 300 S 829 372, 780 419 S 813 520, 744 555 S 608 551, 515 581 S 350 571, 266 593 S 202 531, 208 472 S 178 384, 198 331 S 194 291, 220 269 Z" />
                    </g>
                  </>
                )}

                <path d="M 99 602 C 221 556, 208 453, 345 458 C 441 461, 440 351, 561 362 C 687 374, 642 282, 810 214 C 866 192, 861 153, 889 129" fill="none" stroke="#38bdf8" strokeOpacity="0.16" strokeWidth="13" strokeLinecap="round" />
                <path d="M 99 602 C 221 556, 208 453, 345 458 C 441 461, 440 351, 561 362 C 687 374, 642 282, 810 214 C 866 192, 861 153, 889 129" fill="none" stroke="#7dd3fc" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 8" />
                <path d={completeRoutePath} fill="none" stroke="#050807" strokeOpacity="0.8" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d={completeRoutePath} fill="none" stroke="url(#routeGlow)" strokeOpacity="0.84" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 8" />
                <path d="M 156 332 l 15 -23 l 15 23 z M 179 332 l 15 -31 l 20 31 z M 775 520 l 14 -22 l 14 22 z M 800 520 l 19 -29 l 19 29 z" fill="#c4b5fd" fillOpacity="0.11" stroke="#c4b5fd" strokeOpacity="0.16" />
              </svg>

              {/* Region Interactive Circle Nodes */}
              {activeLocations.map((region, index) => {
                const unlocked = isRegionUnlocked(region);
                const selected = selectedRegion?.id === region.id;

                return (
                  <button
                    key={region.id}
                    onClick={() => handleSelectRegion(region)}
                    style={{ left: `${region.coords.x}%`, top: `${region.coords.y}%` }}
                    className={cn(
                      'absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group transition-all duration-300 active:scale-95',
                      selected ? 'z-20' : 'z-10',
                      unlocked ? 'cursor-pointer' : 'cursor-not-allowed'
                    )}
                  >
                    <div className="relative">
                      {/* Pulsing Outer Aura */}
                      {unlocked && (
                        <div className="absolute -inset-2 rounded-full blur-md opacity-40 group-hover:opacity-100 transition-opacity animate-pulse-slow duration-1000 bg-indigo-400/20" />
                      )}

                      {/* Ring Border */}
                      <div
                        className={cn(
                          'w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 flex items-center justify-center relative shadow-lg transition-transform group-hover:scale-110',
                          selected
                            ? 'border-amber-400 bg-[#111111] shadow-amber-500/25'
                            : unlocked
                              ? 'border-white/15 bg-[#111111] hover:border-indigo-400'
                              : 'border-white/5 bg-[#0a0a0a] opacity-60'
                        )}
                      >
                        {unlocked ? (
                          <MapPin
                            className={cn(
                              'w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 drop-shadow-[0_3px_4px_rgba(0,0,0,0.7)]',
                              selected ? 'text-amber-300' : 'text-indigo-200'
                            )}
                          />
                        ) : (
                          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white/30" />
                        )}

                        {/* Spark indicator for unfinished Anomaly */}
                        {unlocked && !getAnomaliesCompleted().includes(region.anomaly.id) && (
                          <div className="absolute -top-0.5 -right-0.5 z-10 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-red-500 rounded-full border border-black animate-ping" />
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1.5 flex h-4 min-w-4 sm:h-5 sm:min-w-5 items-center justify-center rounded-full border border-indigo-300/30 bg-[#111111] px-1 text-[8px] sm:text-[9px] font-black text-indigo-200">
                        {index + 1}
                      </span>
                    </div>

                    {/* Region Information Bubble */}
                    <div
                      className={cn(
                        'mt-1 sm:mt-1.5 px-1 sm:px-1.5 py-0.5 sm:py-1 bg-[#111111]/90 backdrop-blur-md rounded-lg sm:rounded-xl border text-center transition-colors shadow-xl',
                        selected ? 'border-amber-500/60 text-white' : 'border-white/10 text-white/55 group-hover:text-white'
                      )}
                    >
                      <div className="text-[7px] sm:text-[8px] lg:text-[9px] font-black leading-tight max-w-[66px] sm:max-w-[76px] lg:max-w-[84px] uppercase tracking-tighter line-clamp-2">
                        {region.name}
                      </div>
                      {!unlocked && (
                        <div className="hidden sm:block text-[7px] text-red-500/80 font-mono font-extrabold uppercase mt-0.5">
                          Закрыто
                        </div>
                      )}
                      <div className="mt-0.5 sm:mt-1 flex justify-center gap-1">
                        <Gift className={cn('h-2.5 w-2.5 sm:h-3 sm:w-3', getChestsClaimed().includes(region.chest.id) ? 'text-emerald-400' : 'text-amber-400')} />
                        <ShieldAlert className={cn('h-2.5 w-2.5 sm:h-3 sm:w-3', getAnomaliesCompleted().includes(region.anomaly.id) ? 'text-emerald-400' : 'text-rose-400')} />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Info Sidebar Section */}
        <div className="w-full md:w-[370px] lg:w-[420px] shrink-0 bg-[#111111]/40 p-4 sm:p-5 md:overflow-y-auto map-scrollbar flex flex-col relative z-20">
          <AnimatePresence mode="wait">
            {selectedRegion ? (
              <motion.div
                key={selectedRegion.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
                className="flex flex-col gap-4"
              >
                {/* Visual Banner */}
                <div className="p-4 rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/80 via-[#111111]/70 to-indigo-950/30 shadow-inner text-left relative overflow-hidden">
                  <div className="relative z-10">
                    <span className="text-[9px] font-black uppercase tracking-widest bg-black/60 px-2 py-0.5 rounded border border-white/5">
                      {dimensionLabels[activeDimension]}
                    </span>
                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-black italic tracking-tighter text-white uppercase mt-2 leading-tight">
                      {selectedRegion.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/70 font-medium leading-relaxed mt-1.5">
                      {selectedRegion.description}
                    </p>
                    <p className="mt-2.5 text-[10px] font-mono uppercase tracking-wide text-white/45">
                      {selectedRegion.storyRange} сюжета
                    </p>
                  </div>
                  <Map className="absolute -right-8 -bottom-8 w-28 h-28 opacity-5 pointer-events-none transform rotate-12" />
                </div>

                {isRegionUnlocked(selectedRegion) ? (
                  <div className="space-y-4 pb-2">
                    {/* Treasure Chests Panel */}
                    <div>
                      <h4 className="text-[11px] font-black uppercase text-white/40 tracking-widest mb-2">
                        Сокровище точки
                      </h4>
                      <div className="grid grid-cols-1 gap-2">
                        {selectedRegion.chests.map(chest => {
                          const claimed = getChestsClaimed().includes(chest.id);
                          return (
                            <div
                              key={chest.id}
                              className={cn(
                                'p-3 bg-[#0a0a0a] rounded-2xl border transition-all flex justify-between items-center gap-3',
                                claimed ? 'border-white/5 opacity-60' : 'border-white/10'
                              )}
                            >
                              <div className="min-w-0">
                                <span className={cn('font-bold text-xs sm:text-sm block truncate', claimed ? 'text-white/40 line-through' : 'text-white/90')}>
                                  {chest.name}
                                </span>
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
                                  'px-3 py-1.5 rounded-xl font-mono font-bold text-[10px] uppercase shrink-0 transition-all',
                                  claimed
                                    ? 'bg-[#111111] text-white/40 border border-white/5'
                                    : 'bg-amber-600 hover:bg-amber-500 text-black hover:scale-105 active:scale-95'
                                )}
                              >
                                {claimed ? 'Собрано' : 'Открыть'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Regional Anomaly Panel */}
                    <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 rounded-3xl">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-[11px] font-black uppercase text-indigo-400 tracking-widest flex items-center gap-1.5">
                          <ShieldAlert className="w-4 h-4 text-indigo-400 animate-pulse" /> Сигнатура аномалии
                        </h4>
                        {getAnomaliesCompleted().includes(selectedRegion.anomaly.id) && (
                          <span className="flex items-center gap-1 text-[11px] text-green-400 font-black font-mono">
                            <CheckCircle className="w-3.5 h-3.5 text-green-400" /> Зачищено
                          </span>
                        )}
                      </div>

                      <h5 className="font-extrabold text-sm sm:text-base text-white">{selectedRegion.anomaly.name}</h5>
                      <p className="text-xs text-white/55 leading-relaxed mt-1 font-mono">
                        <span className="text-indigo-300 font-bold">Эффект аномалии: </span>
                        {selectedRegion.anomaly.disorder}
                      </p>

                      <div className="flex flex-wrap gap-2 items-center my-3">
                        <span className="text-[10px] font-bold text-white/40 font-mono uppercase tracking-wider">
                          Группа врагов ({selectedRegion.anomaly.level} lvl):
                        </span>
                        <div className="flex gap-1.5">
                          {selectedRegion.anomaly.enemyIcons.map((ic, index) => (
                            <span
                              key={index}
                              className="w-7 h-7 bg-[#111111] border border-white/5 rounded-xl flex items-center justify-center text-sm shadow-md"
                              title={selectedRegion.anomaly.enemies[index]}
                            >
                              {ic}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-2 pt-2 border-t border-indigo-500/10">
                        <div className="text-[9px] font-mono text-white/50 space-y-0.5">
                          <div className="text-pink-400 font-black flex items-center gap-0.5">+ {selectedRegion.anomaly.reward.gems} 💎</div>
                          <div className="text-yellow-400 font-black">+ {selectedRegion.anomaly.reward.gold} G</div>
                          <div className="text-green-400 font-bold">+ {selectedRegion.anomaly.reward.exp} EXP</div>
                        </div>

                        <button
                          disabled={getAnomaliesCompleted().includes(selectedRegion.anomaly.id)}
                          onClick={() => startAnomalyBattle(selectedRegion)}
                          className="px-4 sm:px-5 py-2.5 bg-gradient-to-r from-red-600 to-indigo-600 hover:from-red-500 hover:to-indigo-500 disabled:from-emerald-800 disabled:to-emerald-900 disabled:text-emerald-200 disabled:cursor-not-allowed text-white font-extrabold text-[11px] sm:text-xs uppercase rounded-2xl tracking-wider shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 disabled:hover:scale-100 transition-all"
                        >
                          {getAnomaliesCompleted().includes(selectedRegion.anomaly.id) ? 'Зачищено' : 'Войти в аномалию'}
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 sm:p-8 text-center bg-[#0a0a0a]/60 rounded-3xl border border-white/5 border-dashed">
                    <Lock className="w-10 h-10 text-white/20 mb-3 animate-bounce" />
                    <h4 className="font-bold text-white/45 uppercase text-xs tracking-wider">Сектор заблокирован</h4>
                    <p className="text-xs text-white/40 font-mono mt-1 px-2 leading-relaxed">
                      {selectedRegion.unlockLabel}
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-white/30 py-10">
                <Globe className="w-14 h-14 mb-3 opacity-10 animate-pulse-slow" />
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
